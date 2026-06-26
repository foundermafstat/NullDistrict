import { MobileShell } from "@nft-dnd/game-ui";
import {
  findPath,
  type JoystickVector,
  nearestAdjacentWalkable,
  type PixiWorldSelection
} from "@nft-dnd/isometric-engine";
import type {
  BottomSheetKind,
  CombatState,
  HudStatus,
  InteractiveObject,
  InventoryItem,
  NpcState,
  PlayerState,
  QuestState,
  RemotePlayerState,
  ShadowLedgerRunState,
  TileCoord,
  WorldMap
} from "@nft-dnd/shared";
import { appendQuestEvent, createInitialShadowLedgerRun, getSceneForPhase, QUEST_PHASES, tileKey } from "@nft-dnd/shared";
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  acceptQuestOnServer,
  loadPlayer,
  loadQuestRun,
  loadWorld,
  persistPlayerPosition,
  recordQuestEventOnServer,
  wsUrl
} from "../api/gameApi";
import { loadStellarConfig } from "../stellar/config";
import { getContractStatus } from "../stellar/contracts";
import { connectFreighter, type WalletStatus } from "../stellar/freighter";
import { prepareStartRun, type StartRunResult } from "../stellar/tx";
import { BottomActionBar } from "../ui/BottomActionBar";
import { ChainFeed } from "../ui/ChainFeed";
import { ChoiceModal } from "../ui/ChoiceModal";
import { CombatSheet } from "../ui/CombatSheet";
import { DialogueSheet } from "../ui/DialogueSheet";
import { ExposureMeter } from "../ui/ExposureMeter";
import { InventorySheet } from "../ui/InventorySheet";
import { ObjectiveTracker } from "../ui/ObjectiveTracker";
import { ObjectSheet } from "../ui/ObjectSheet";
import { ProofOverlay } from "../ui/ProofOverlay";
import { QuestSheet } from "../ui/QuestSheet";
import { TopStatusBar } from "../ui/TopStatusBar";
import { WalletSheet } from "../ui/WalletSheet";
import { PixiWorldView, type PixiWorldHandle } from "./PixiWorldView";

const baseQuest: QuestState = {
  id: "shadow-ledger-001",
  title: "Shadow Ledger",
  giver: "City Voice",
  description: "Reach Gate K-9 and discover why public blockchain events can become route intelligence.",
  objective: "Reach Gate K-9",
  status: "available",
  progress: 0,
  target: 10
};

const starterItem: InventoryItem = {
  id: "iron-charm",
  name: "Iron Charm",
  rarity: "uncommon",
  icon: "◈",
  equipped: false,
  description: "Increases defense by 2."
};

const witnessCredentialItem: InventoryItem = {
  id: "witness-credential",
  name: "Witness Credential",
  rarity: "uncommon",
  icon: "◇",
  equipped: false,
  description: "Sealed proof material from Orin Vesk."
};

const badgeItem: InventoryItem = {
  id: "shadow-ledger-badge",
  name: "Ghost Signal Badge",
  rarity: "rare",
  icon: "✦",
  equipped: false,
  description: "Non-transferable badge authorized by proof verification."
};

const isAdjacent = (a: TileCoord, b: TileCoord) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;

type JoystickState = {
  pointerId: number;
  origin: { x: number; y: number };
  knob: { x: number; y: number };
};

const joystickRadius = 54;
const joystickDeadZone = 8;
const questRunStorageKey = "shadow-ledger-run";
const stellarConfig = loadStellarConfig();

const loadSavedQuestRun = () => {
  try {
    const value = window.localStorage.getItem(questRunStorageKey);
    return value ? (JSON.parse(value) as ShadowLedgerRunState) : null;
  } catch {
    return null;
  }
};

const getStagePoint = (element: HTMLElement, event: ReactPointerEvent) => {
  const rect = element.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
};

const getJoystickVector = (origin: { x: number; y: number }, point: { x: number; y: number }) => {
  const dx = point.x - origin.x;
  const dy = point.y - origin.y;
  const distance = Math.hypot(dx, dy);
  if (distance < joystickDeadZone) {
    return {
      knob: origin,
      vector: undefined
    };
  }

  const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
  const magnitude = Math.min(1, distance / joystickRadius);
  const vector: JoystickVector = {
    x: Math.cos(angle),
    y: Math.sin(angle),
    magnitude
  };

  return {
    knob: {
      x: origin.x + vector.x * joystickRadius * magnitude,
      y: origin.y + vector.y * joystickRadius * magnitude
    },
    vector
  };
};

export const GameScreen = () => {
  const [world, setWorld] = useState<WorldMap | null>(null);
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [objects, setObjects] = useState<InteractiveObject[]>([]);
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayerState[]>([]);
  const [activeSheet, setActiveSheet] = useState<BottomSheetKind>(null);
  const [selectedObject, setSelectedObject] = useState<InteractiveObject | null>(null);
  const [selectedNpc, setSelectedNpc] = useState<NpcState | null>(null);
  const [quest, setQuest] = useState<QuestState>(baseQuest);
  const [questRun, setQuestRun] = useState<ShadowLedgerRunState | null>(null);
  const [wallet, setWallet] = useState<WalletStatus>({ state: "missing", label: "not connected" });
  const [startRunResult, setStartRunResult] = useState<StartRunResult | null>(null);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [combat, setCombat] = useState<CombatState | null>(null);
  const [status, setStatus] = useState<HudStatus>({ fps: 0, chunkCount: 0, connection: "offline" });
  const [joystick, setJoystick] = useState<JoystickState | null>(null);
  const engineRef = useRef<PixiWorldHandle | null>(null);
  const playerRef = useRef<PlayerState | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([loadWorld(), loadQuestRun()]).then(async ([loadedWorld, loadedQuestRun]) => {
      const loadedPlayer = await loadPlayer(loadedWorld);
      if (!mounted) return;
      setWorld(loadedWorld);
      setObjects(loadedWorld.objects);
      setPlayer(loadedPlayer);
      setQuestRun(loadedQuestRun ?? loadSavedQuestRun() ?? createInitialShadowLedgerRun("shadow-ledger-001", loadedPlayer.id));
      playerRef.current = loadedPlayer;
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!questRun) return;
    window.localStorage.setItem(questRunStorageKey, JSON.stringify(questRun));
  }, [questRun]);

  useEffect(() => {
    if (!player) return;
    setStatus((current) => ({ ...current, connection: "connecting" }));
    const socket = new WebSocket(wsUrl());

    socket.addEventListener("open", () => {
      setStatus((current) => ({ ...current, connection: "online" }));
      socket.send(JSON.stringify({ type: "hello", player: { ...player, color: "#e7c86d", updatedAt: Date.now() } }));
    });

    socket.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data));
      if (message.type === "player_positions" || message.type === "hello") {
        setRemotePlayers((message.players ?? []).filter((remote: RemotePlayerState) => remote.id !== player.id));
      }
    });

    socket.addEventListener("close", () => setStatus((current) => ({ ...current, connection: "offline" })));

    const timer = setInterval(() => {
      const current = playerRef.current;
      if (socket.readyState === socket.OPEN && current) {
        socket.send(JSON.stringify({ type: "position", player: { ...current, color: "#e7c86d", updatedAt: Date.now() } }));
      }
    }, 900);

    return () => {
      clearInterval(timer);
      socket.close();
    };
  }, [player?.id]);

  const objectByTile = useMemo(() => new Map(objects.map((object) => [tileKey(object), object])), [objects]);
  const activeScene = getSceneForPhase(questRun?.phase ?? "intro");
  const contractStatus = getContractStatus(stellarConfig);
  const activePhase = questRun?.phase ?? "intro";
  const walletEnabled = QUEST_PHASES.indexOf(activePhase) >= QUEST_PHASES.indexOf("stellar_anchor");
  const sceneQuest: QuestState = {
    ...quest,
    title: activeScene.title,
    giver: activeScene.speaker,
    description: activeScene.summary,
    objective: activeScene.objective,
    progress: QUEST_PHASES.indexOf(activeScene.phase) + 1,
    target: QUEST_PHASES.length
  };

  const updatePlayerTile = (tile: TileCoord) => {
    setPlayer((current) => {
      if (!current) return current;
      const next = { ...current, x: tile.x, y: tile.y };
      playerRef.current = next;
      return next;
    });
    void persistPlayerPosition(tile);
    void recordQuestEvent({ type: "PLAYER_MOVED", payload: { x: tile.x, y: tile.y } });
  };

  const recordQuestEvent = async (event: Parameters<typeof recordQuestEventOnServer>[0]) => {
    const serverRun = await recordQuestEventOnServer(event);
    setQuestRun((current) => {
      if (serverRun) return serverRun;
      if (!current) return current;
      return appendQuestEvent(current, {
        id: `local-event-${current.events.length + 1}`,
        phase: current.phase,
        createdAt: Date.now(),
        ...event
      });
    });
  };

  const moveTo = (target: TileCoord, onComplete?: () => void) => {
    if (!world || !playerRef.current) return;
    const start = { x: Math.round(playerRef.current.x), y: Math.round(playerRef.current.y) };
    const path = findPath(world, start, target, objects);
    if (path.length > 0) {
      engineRef.current?.moveAlong(path, onComplete);
      setStatus((current) => ({ ...current, selectedTile: `${target.x}:${target.y}` }));
    }
  };

  const openObject = (object: InteractiveObject) => {
    setSelectedObject(object);
    if (object.kind === "enemy") {
      setCombat({
        enemyId: object.id,
        enemyName: object.label,
        enemyHp: object.hp ?? 0,
        enemyMaxHp: object.maxHp ?? object.hp ?? 1,
        playerHp: playerRef.current?.hp ?? 82
      });
      setActiveSheet("combat");
    } else {
      setActiveSheet("object");
    }
  };

  const handleSelection = (selection: PixiWorldSelection) => {
    if (!world || !playerRef.current) return;
    const start = { x: Math.round(playerRef.current.x), y: Math.round(playerRef.current.y) };
    setStatus((current) => ({ ...current, selectedTile: `${selection.tile.x}:${selection.tile.y}` }));

    if (selection.npc) {
      const open = () => {
        setSelectedNpc(selection.npc ?? null);
        setActiveSheet("dialogue");
      };
      if (isAdjacent(start, selection.npc)) open();
      else {
        const adjacent = nearestAdjacentWalkable(world, start, selection.npc, objects);
        if (adjacent) engineRef.current?.moveAlong(adjacent.path, open);
      }
      return;
    }

    const object = selection.object ?? objectByTile.get(tileKey(selection.tile));
    if (object) {
      if (isAdjacent(start, object)) openObject(object);
      else {
        const adjacent = nearestAdjacentWalkable(world, start, object, objects);
        if (adjacent) engineRef.current?.moveAlong(adjacent.path, () => openObject(object));
      }
      return;
    }

    moveTo(selection.tile);
  };

  const addInventoryItem = (item: InventoryItem) => {
    setInventory((current) => (current.some((existing) => existing.id === item.id) ? current : [item, ...current]));
  };

  const progressQuest = async () => {
    if (activePhase === "intro") {
      const serverQuest = await acceptQuestOnServer();
      setQuest(serverQuest ?? { ...quest, status: "active" });
      const serverRun = await loadQuestRun();
      if (serverRun) setQuestRun(serverRun);
      else void recordQuestEvent({ type: "QUEST_ACCEPTED" });
    } else if (["lyra_warning", "neon_clinic", "stellar_anchor", "badge_claim"].includes(activePhase)) {
      if (activePhase === "neon_clinic") addInventoryItem(witnessCredentialItem);
      void recordQuestEvent({ type: "SCENE_ADVANCED", payload: { phase: activePhase } });
    }
    setActiveSheet("quest");
  };

  const revealPublicData = (exposureDelta: number) => {
    void recordQuestEvent({
      type: "PUBLIC_REVEAL",
      exposureDelta,
      payload: { phase: questRun?.phase ?? "intro" }
    });
  };

  const generateProof = () => {
    void recordQuestEvent({
      type: "PROOF_GENERATED",
      exposureDelta: 5,
      payload: { phase: questRun?.phase ?? "intro" }
    });
  };

  const confirmContract = () => {
    addInventoryItem(badgeItem);
    void recordQuestEvent({
      type: "CONTRACT_CONFIRMED",
      payload: { phase: activePhase }
    });
  };

  const connectWallet = async () => {
    setWallet(await connectFreighter(stellarConfig));
  };

  const startRun = () => {
    setStartRunResult(prepareStartRun(stellarConfig, wallet, questRun));
  };

  const openChest = () => {
    if (!selectedObject) return;
    const nextObjects = objects.map((object) =>
      object.id === selectedObject.id ? { ...object, opened: true } : object
    );
    setObjects(nextObjects);
    engineRef.current?.setObjects(nextObjects);
    setInventory((current) => (current.some((item) => item.id === starterItem.id) ? current : [starterItem, ...current]));
    setSelectedObject({ ...selectedObject, opened: true });
    setActiveSheet("inventory");
  };

  const attackEnemy = () => {
    if (!combat || !selectedObject) return;
    const nextHp = Math.max(0, combat.enemyHp - 12);
    engineRef.current?.showFloatingDamage(selectedObject, 12);
    setCombat({ ...combat, enemyHp: nextHp, floatingDamage: 12 });
    const nextObjects = objects.map((object) =>
      object.id === selectedObject.id ? { ...object, hp: nextHp, blocking: nextHp > 0 } : object
    );
    setObjects(nextObjects);
    if (nextHp === 0) {
      setQuest((current) => ({ ...current, status: "active", progress: Math.min(current.target, current.progress + 1) }));
    }
  };

  const equipItem = (id: string) => {
    setInventory((current) => current.map((item) => ({ ...item, equipped: item.id === id ? !item.equipped : item.equipped })));
  };

  const startJoystick = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== "touch") return;
    const target = event.target as HTMLElement;
    if (target.closest(".debug-strip, .virtual-joystick")) return;
    const origin = getStagePoint(event.currentTarget, event);
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointer events used by smoke tests may not register an active pointer.
    }
    setJoystick({ pointerId: event.pointerId, origin, knob: origin });
    engineRef.current?.setJoystickVector(undefined);
  };

  const moveJoystick = (event: ReactPointerEvent<HTMLElement>) => {
    if (!joystick || joystick.pointerId !== event.pointerId) return;
    event.preventDefault();
    const point = getStagePoint(event.currentTarget, event);
    const { knob, vector } = getJoystickVector(joystick.origin, point);
    setJoystick({ ...joystick, knob });
    engineRef.current?.setJoystickVector(vector);
  };

  const stopJoystick = (event: ReactPointerEvent<HTMLElement>) => {
    if (!joystick || joystick.pointerId !== event.pointerId) return;
    event.preventDefault();
    engineRef.current?.setJoystickVector(undefined);
    setJoystick(null);
  };

  if (!world || !player) {
    return (
      <MobileShell>
        <div className="loading-state">Loading old road...</div>
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <TopStatusBar player={player} status={status} />
      <section
        className="game-stage"
        aria-label="Isometric world"
        onPointerDown={startJoystick}
        onPointerMove={moveJoystick}
        onPointerUp={stopJoystick}
        onPointerCancel={stopJoystick}
        onPointerLeave={stopJoystick}
      >
        <PixiWorldView
          ref={engineRef}
          world={world}
          player={player}
          objects={objects}
          remotePlayers={remotePlayers}
          onSelection={handleSelection}
          onHover={(tile) => setStatus((current) => ({ ...current, selectedTile: `${tile.x}:${tile.y}` }))}
          onPlayerStep={updatePlayerTile}
          onStats={(stats) => setStatus((current) => ({ ...current, ...stats }))}
        />
        <div className="story-hud">
          <ObjectiveTracker title={activeScene.title} objective={activeScene.objective} />
          <ExposureMeter run={questRun} />
          <ChainFeed events={questRun?.events ?? []} />
        </div>
        <ChoiceModal phase={activePhase} onReveal={revealPublicData} onProve={generateProof} />
        <ProofOverlay phase={activePhase} onConfirm={confirmContract} />
        <div className="debug-strip">
          <span>{status.selectedTile ?? "tap tile"}</span>
          <span>{questRun?.phase ?? "intro"}</span>
          <span>{status.chunkCount} chunks</span>
          <span>{status.fps} fps</span>
        </div>
        {joystick && (
          <div
            className="virtual-joystick"
            style={{ left: joystick.origin.x, top: joystick.origin.y }}
            aria-hidden="true"
          >
            <span
              className="virtual-joystick__knob"
              style={{
                transform: `translate(${joystick.knob.x - joystick.origin.x}px, ${joystick.knob.y - joystick.origin.y}px)`
              }}
            />
          </div>
        )}
      </section>
      <BottomActionBar active={activeSheet} walletEnabled={walletEnabled} onOpen={setActiveSheet} />
      {activeSheet === "quest" && <QuestSheet quest={sceneQuest} onAccept={progressQuest} onClose={() => setActiveSheet(null)} />}
      {activeSheet === "inventory" && (
        <InventorySheet items={inventory.length ? inventory : [starterItem]} onEquip={equipItem} onClose={() => setActiveSheet(null)} />
      )}
      {activeSheet === "dialogue" && selectedNpc && (
        <DialogueSheet
          npc={selectedNpc}
          onChoice={(choice) => {
            if (choice === "accept") void progressQuest();
            if (choice === "leave") setActiveSheet(null);
          }}
          onClose={() => setActiveSheet(null)}
        />
      )}
      {activeSheet === "object" && selectedObject && (
        <ObjectSheet
          object={selectedObject}
          onOpen={selectedObject.kind === "chest" ? openChest : () => setActiveSheet(null)}
          onClose={() => setActiveSheet(null)}
        />
      )}
      {activeSheet === "combat" && combat && <CombatSheet combat={combat} onAttack={attackEnemy} onClose={() => setActiveSheet(null)} />}
      {activeSheet === "wallet" && (
        <WalletSheet
          run={questRun}
          wallet={wallet}
          contractStatus={contractStatus}
          startRunResult={startRunResult}
          onConnect={connectWallet}
          onStartRun={startRun}
          onClose={() => setActiveSheet(null)}
        />
      )}
    </MobileShell>
  );
};
