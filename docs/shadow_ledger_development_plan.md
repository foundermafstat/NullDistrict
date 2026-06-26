# Shadow Ledger: технический план разработки

Дата: 2026-06-26  
Источник дизайна: `docs/shadow_ledger_design_document.md`  
Текущее состояние: PixiJS-прототип с миром, героем, NPC, объектами, перемещением, диалогами, mock quest/combat/inventory и Express/ws сервером.  
Целевой результат: playable browser game demo `Shadow Ledger: The Chain Is Watching` на 10-15 минут, где сюжетная цепочка Reveal vs Prove интегрирована со Stellar Testnet и Soroban smart contract flow.

## 1. Правило названия

1. Игра называется **Shadow Ledger: The Chain Is Watching**.
2. Короткое UI-название: **Shadow Ledger**.
3. **Null District** остается названием города/района внутри сюжета, а не названием игры.
4. Все новые README, HUD, browser title, pitch, badge metadata и build artifacts должны использовать `Shadow Ledger`.
5. `Null District` допустим только в лоре, диалогах, названиях сцен, карте и asset-промтах как место действия.

## 2. Базовая архитектура

1. `apps/game-client` остается основным Vite React/PixiJS клиентом.
2. `apps/game-server` остается mock/runtime API для мира, игрока, quest state и WebSocket.
3. `packages/isometric-engine` расширяется только игровыми системами рендера и ввода.
4. `packages/worldgen` расширяется под районы Null District, сюжетные зоны и collision data.
5. `packages/shared` становится источником типов quest, exposure, wallet, proof, badge, NPC, dialogue и contract DTO.
6. Новый workspace `contracts/` добавляется только когда начинается Soroban-этап.
7. Mock proof допускается только как временный dev-path за флагом `DEMO_MOCK_PROOF=true`.

## 3. Этапы разработки

### Этап 1. Брендинг и фиксация scope

1. Проверить все пользовательские вхождения старого названия.  
   Что делаем: ищем прежний runtime-бренд, запрещенные title-варианты и формулировки, где `Null District` звучит как название игры.  
   Проверка: targeted search не возвращает брендовых вхождений старого названия.

2. Заменить runtime-бренд на Shadow Ledger.  
   Что делаем: обновляем HUD title, `<title>`, aria-label и документацию прототипа.  
   Проверка: targeted typecheck клиента и визуальная проверка top bar.

3. Зафиксировать правило `Null District = location`.  
   Что делаем: добавляем правило в этот документ и не трогаем сюжетные упоминания города.  
   Проверка: дизайн-док не теряет лорные сцены про Null District.

4. Создать техническую карту MVP.  
   Что делаем: связываем текущий примитив с целевой игрой: world scene, NPC, movement, dialogue, Exposure, wallet, proof, contract, badge.  
   Проверка: каждый пункт MVP имеет owner module.

5. Обновить README.  
   Что делаем: описываем текущий прототип как Shadow Ledger Pixi Prototype.  
   Проверка: README не обещает еще не созданную production-интеграцию.

### Этап 2. Игровая модель и shared-типы

6. Добавить `ExposureTier`.  
   Что делаем: `ghost`, `traceable`, `hunted`, `indexed`.  
   Проверка: unit-test mapping процента Exposure в tier.

7. Добавить `QuestPhase`.  
   Что делаем: фазы `intro`, `public_signal`, `lyra_warning`, `neon_clinic`, `stellar_anchor`, `witness_gate`, `blind_vault`, `final_proof`, `badge_claim`, `ending`.  
   Проверка: state machine не позволяет перескочить через обязательные сцены.

8. Добавить `RevealProveChoice`.  
   Что делаем: единый тип для choices, exposure delta, private/public outputs.  
   Проверка: test на Reveal +20/+40 и Prove +3/+5.

9. Добавить `WitnessCredential`.  
   Что делаем: model для sealed credential, witness root, private witness id и UI-safe label.  
   Проверка: публичный DTO не содержит `witnessId`.

10. Добавить `RewardCommitment`.  
    Что делаем: rewardId/salt остаются private, commitment/tier output становятся public.  
    Проверка: сериализация не отправляет salt в client feed.

11. Добавить `BadgeMetadata`.  
    Что делаем: ending, scoreTier, exposureTier, witnessStatus, proofHash, transcriptHash.  
    Проверка: metadata не содержит exactScore, routeChoices, witnessId.

12. Добавить `ContractAddresses`.  
    Что делаем: registry, verifier, badge, network passphrase, rpcUrl.  
    Проверка: client не стартует Stellar flow без testnet config.

### Этап 3. Quest state machine

13. Реализовать `questStateMachine`.  
    Что делаем: deterministic переходы между 10 сценами из дизайн-дока.  
    Проверка: unit-test всех разрешенных переходов.

14. Привязать текущий mock quest accept к Scene 1-3.  
    Что делаем: существующий NPC flow начинает менять `QuestPhase`.  
    Проверка: при диалоге с NPC phase меняется без reload.

15. Добавить event log.  
    Что делаем: хранить события `PLAYER_MOVED`, `PUBLIC_REVEAL`, `PROOF_GENERATED`, `CONTRACT_CONFIRMED`.  
    Проверка: replay событий воспроизводит phase и exposure.

16. Добавить save/restore session state.  
    Что делаем: localStorage для demo и server state для одного run.  
    Проверка: refresh сохраняет фазу, но не теряет позицию игрока.

17. Добавить run commitment.  
    Что делаем: при старте run создаем commitment из questId, player seed и transcript hash.  
    Проверка: одинаковый seed дает одинаковый commitment в тесте.

### Этап 4. Расширение карты Null District

18. Разделить карту на сюжетные зоны.  
    Что делаем: Entrance, Gate K-9, Lyra node, Neon Clinic, X-Ray Gate, Blind Vault, Final Terminal.  
    Проверка: координаты зон существуют и достижимы pathfinding.

19. Добавить story object ids.  
    Что делаем: gate-k9, lyra-terminal, orin-clinic, xray-gate, vault-a/b/c, final-terminal.  
    Проверка: API `/api/world` возвращает эти объекты.

20. Добавить blocked/unblocked routes.  
    Что делаем: route unlock зависит от quest phase и exposure.  
    Проверка: pathfinding не строит путь через locked gate.

21. Добавить патрульные зоны.  
    Что делаем: drone patrol nodes и danger radius.  
    Проверка: при Exposure >= 20 дрон появляется у East Market.

22. Добавить visual states объектов.  
    Что делаем: gate open/closed, clinic lit/dark, vault sealed/open, terminal idle/verifying.  
    Проверка: Pixi renderer меняет состояние без пересоздания всего мира.

23. Добавить map debug overlay.  
    Что делаем: показываем zones, object ids, blocked tiles только в dev mode.  
    Проверка: overlay скрыт в production build.

### Этап 5. Диалоги и сюжетная цепочка

24. Создать structured dialogue data.  
    Что делаем: Lyra, Orin, City Voice, The Auditor, terminal messages.  
    Проверка: dialogue ids покрывают все 10 сцен.

25. Scene 1: Rain on the Ledger.  
    Что делаем: movement tutorial, city voice, Gate K-9 marker.  
    Проверка: игрок доходит до Gate K-9 без wallet.

26. Scene 2: First Public Signal.  
    Что делаем: scripted public reveal, Exposure +20, первое появление Eidolon feed.  
    Проверка: после reveal создается event `PUBLIC_SIGNAL_INDEXED`.

27. Scene 3: Lyra's Warning.  
    Что делаем: объяснение `Reveal` vs `Prove` через короткий диалог.  
    Проверка: после диалога unlock next objective = Neon Clinic.

28. Scene 4: Neon Clinic.  
    Что делаем: Orin дает Witness Credential.  
    Проверка: inventory содержит sealed credential без раскрытия witnessId в UI.

29. Scene 5: Stellar Anchor.  
    Что делаем: wallet gate появляется только после драматического контекста.  
    Проверка: кнопка connect недоступна до нужной фазы.

30. Scene 6: Witness Gate.  
    Что делаем: выбор Reveal Witness или Generate ZK Proof.  
    Проверка: Reveal делает witnessStatus `at_risk`, Prove делает `protected`.

31. Scene 7: Blind Vault.  
    Что делаем: reward commitment без раскрытия rewardId.  
    Проверка: при Prove scanner видит только commitment.

32. Scene 8: Final Proof Terminal.  
    Что делаем: собираем final proof inputs и запускаем verification flow.  
    Проверка: невозможно claim badge без final proof event.

33. Scene 9: Badge Claim.  
    Что делаем: mint non-transferable badge или mock badge в dev.  
    Проверка: UI показывает tx/hash или mock marker.

34. Scene 10: Ending.  
    Что делаем: ending зависит от exposureTier и witnessStatus.  
    Проверка: четыре концовки достижимы тестовыми сценариями.

### Этап 6. HUD и UX

35. Добавить Exposure meter.  
    Что делаем: UI `[GHOST SIGNAL] 12%` с tier colors.  
    Проверка: meter не ломает mobile top bar.

36. Добавить Eidolon Index Feed.  
    Что делаем: feed событий публичного наблюдателя.  
    Проверка: Reveal добавляет actionable строки, Prove добавляет unresolved строки.

37. Добавить objective tracker.  
    Что делаем: короткая цель текущей сцены.  
    Проверка: objective обновляется при переходах.

38. Добавить choice modal.  
    Что делаем: две кнопки Reveal/Prove с явным exposure delta.  
    Проверка: keyboard/touch работают одинаково.

39. Добавить proof progress overlay.  
    Что делаем: states `preparing`, `generating`, `submitting`, `verified`, `failed`.  
    Проверка: failed state возвращает игрока без потери quest state.

40. Добавить wallet panel.  
    Что делаем: account, network, contract status, start_run status.  
    Проверка: неправильная сеть показывает понятную ошибку.

### Этап 7. NPC, враги и последствия

41. Расширить NPC model.  
    Что делаем: role, phase visibility, dialogue tree, witness status.  
    Проверка: Orin видим только в Neon Clinic фазе.

42. Добавить drone entity.  
    Что делаем: patrol path, scan cone/radius, alert state.  
    Проверка: дрон появляется после публичного reveal.

43. Добавить enemyDirector.  
    Что делаем: Exposure управляет patrol spawn, blocked routes, clinic state.  
    Проверка: при Exposure 60 маршрут закрывается.

44. Добавить witness consequence.  
    Что делаем: Reveal Witness меняет Neon Clinic на dark/sealed.  
    Проверка: возвращение к clinic показывает другой object state.

45. Добавить stealth-safe movement.  
    Что делаем: герой может обойти дрона через side route.  
    Проверка: pathfinding строит альтернативный путь.

### Этап 8. Stellar wallet integration

46. Подготовить `stellar/` layer в клиенте.  
    Что делаем: modules `freighter`, `rpc`, `contracts`, `tx`.  
    Проверка: unit-test network config parsing.

47. Подключить Freighter.  
    Что делаем: request account, validate testnet, show short public key.  
    Проверка: без Freighter UI показывает install/connect state.

48. Реализовать `start_run` transaction.  
    Что делаем: client формирует tx к QuestRegistry и подписывает через wallet.  
    Проверка: на testnet появляется tx или clear dev error.

49. Добавить contract address config.  
    Что делаем: `.env` keys для registry/verifier/badge и rpc.  
    Проверка: missing env не падает canvas, а блокирует только Stellar action.

50. Добавить read-only contract status.  
    Что делаем: проверить active quest, witness root, reward commitments.  
    Проверка: client показывает `contract ready`.

### Этап 9. Soroban contracts на Stellar Testnet

51. Создать `contracts/quest_registry`.  
    Что делаем: Rust Soroban contract с `init_quest`, `start_run`, `verify_and_claim`, `is_nullifier_used`.  
    Проверка: `cargo test` contract unit tests.

52. Создать `contracts/badge`.  
    Что делаем: non-transferable badge storage и запрет transfer.  
    Проверка: test transfer fails with `NON_TRANSFERABLE`.

53. Создать `contracts/zk_verifier`.  
    Что делаем: сначала interface + mock verifier за dev feature, затем real verifier path.  
    Проверка: mock невозможно включить в testnet deploy profile без явного флага.

54. Добавить shared public input encoding.  
    Что делаем: единый формат `QuestPublicInputs` для client, circuit и contracts.  
    Проверка: fixture public inputs одинаково кодируются в TS и Rust.

55. Добавить nullifier storage.  
    Что делаем: QuestRegistry записывает использованные nullifiers.  
    Проверка: повторный claim с тем же nullifier отклоняется.

56. Добавить reward commitment validation.  
    Что делаем: contract принимает только заранее опубликованные commitments.  
    Проверка: неизвестный commitment отклоняется.

57. Добавить badge mint authorization.  
    Что делаем: mint вызывается только из QuestRegistry после valid proof.  
    Проверка: direct mint не проходит без admin/registry authorization.

58. Деплой на Stellar Testnet.  
    Что делаем: build wasm, deploy contracts, сохранить contract ids в `.env.example`/docs.  
    Проверка: `stellar contract invoke --network testnet` вызывает `init_quest`/read methods.

59. Добавить deploy script.  
    Что делаем: scripted build/deploy/init для testnet.  
    Проверка: dry-run или testnet run выводит registry/verifier/badge ids.

### Этап 10. ZK circuit/proof flow

60. Выбрать circuit stack.  
    Что делаем: Noir предпочтительно для hackathon flow, Circom как fallback только если verifier path проще.  
    Проверка: выбранный stack генерирует proof fixture locally.

61. Описать private inputs.  
    Что делаем: witnessId, witnessSecret, merklePath, routeChoices, dialogueChoices, exactScore, rewardId, rewardSalt, secretRunSeed.  
    Проверка: private inputs не попадают в public transcript.

62. Описать public inputs.  
    Что делаем: questId, playerWalletHash, witnessRoot, rewardCommitment, scoreTier, endingId, exposureTier, nullifier.  
    Проверка: contract принимает только public inputs.

63. Реализовать Merkle witness membership.  
    Что делаем: доказать membership без раскрытия Orin.  
    Проверка: неверный path invalidates proof.

64. Реализовать score/ending constraints.  
    Что делаем: route/dialogue choices дают scoreTier и endingId.  
    Проверка: exactScore нельзя подменить без invalid proof.

65. Реализовать reward commitment constraint.  
    Что делаем: Poseidon(rewardId, rewardSalt, questId) = rewardCommitment.  
    Проверка: другой salt ломает proof.

66. Реализовать nullifier constraint.  
    Что делаем: Poseidon(playerWalletHash, questId, secretRunSeed) = nullifier.  
    Проверка: повторный claim ловится contract storage.

67. Подключить proof generation.  
    Что делаем: browser proving или optional prover service, выбранное решение фиксируется после performance check.  
    Проверка: proof generation укладывается в demo flow или показывает progress/fallback.

68. Подключить verifier contract.  
    Что делаем: `verify_and_claim` вызывает verifier и mint badge.  
    Проверка: invalid proof не меняет storage и не mint badge.

### Этап 11. Asset pipeline и imagegen-промты

69. Составить asset inventory.  
    Что делаем: terrain tiles, road, wet asphalt, gate, clinic, vault, terminal, drone, Echo, Lyra, Orin, Auditor, HUD badges.  
    Проверка: каждый сюжетный объект имеет placeholder или final asset.

70. Сгенерировать ассеты через встроенный `imagegen` только после утверждения списка.  
    Что делаем: один prompt на один asset/variant; project-bound результаты переносим в `apps/game-client/public/assets/shadow-ledger/`.  
    Проверка: ни один referenced asset не остается только в `$CODEX_HOME/generated_images`.

71. Для прозрачных sprite/cutout использовать chroma-key workflow.  
    Что делаем: просим flat `#00ff00` background, затем удаляем chroma key локально helper-скриптом skill.  
    Проверка: PNG имеет alpha, прозрачные углы и без зеленой каймы.

72. Нормализовать sprite sheets.  
    Что делаем: единый frame size, anchor, scale и naming manifest.  
    Проверка: Pixi renderer показывает idle/walk без прыжков позиции.

### Этап 12. Интеграционное тестирование

73. Unit tests.  
    Что делаем: state machine, exposure, public/private DTO, world zones, contract input encoding.  
    Проверка: запускаем только package-scoped tests.

74. Contract tests.  
    Что делаем: registry init, start_run, verify_and_claim, nullifier reuse, badge non-transferable.  
    Проверка: `cargo test` в конкретном contract workspace.

75. E2E: Web2 intro path.  
    Что делаем: старт без wallet, движение, Gate K-9, первый reveal.  
    Проверка: Playwright desktop/mobile видит exposure +20.

76. E2E: protected witness path.  
    Что делаем: Prove Witness, Orin protected, final proof, badge.  
    Проверка: ending `Ghost Signal` достижим.

77. E2E: reveal witness path.  
    Что делаем: Reveal Witness, clinic dark, higher exposure.  
    Проверка: ending не `Ghost Signal`, witnessStatus не `Protected`.

78. Testnet smoke.  
    Что делаем: fresh testnet account, deploy/init, start_run, verify/claim.  
    Проверка: explorer/RPC показывает tx и contract storage updated.

79. Visual QA.  
    Что делаем: screenshot desktop 1440x900 и mobile 390x844.  
    Проверка: canvas nonblank, HUD не перекрывает top/bottom controls.

80. Performance QA.  
    Что делаем: FPS, chunk count, proof progress timing, asset memory.  
    Проверка: gameplay stays responsive while proof overlay runs.

## 4. Imagegen prompt pack

Все промты рассчитаны на built-in `image_gen`. Для прозрачных игровых cutout нужно добавлять chroma-key constraint из prompt.

### 4.1 Null District tile set

```text
Use case: stylized-concept
Asset type: isometric game tileset
Primary request: isometric dark cyberpunk tile set for Shadow Ledger, set in Null District
Scene/backdrop: wet asphalt streets, broken concrete, old financial infrastructure, neon reflections
Subject: 12 readable 2.5D isometric ground tiles: asphalt, road stripe, alley floor, drain, puddle, cracked concrete, cyber cable, sidewalk edge, sewer grate, neon spill, warning stripe, old ledger plate
Style/medium: game-ready stylized concept art, no photorealism
Composition/framing: square tiles, consistent isometric angle, centered, no perspective drift
Lighting/mood: rainy night, red/orange surveillance highlights and blue/violet ZK reflections
Constraints: no text, no watermark, clean tile boundaries, readable at small size
```

### 4.2 Echo sprite concept

```text
Use case: stylized-concept
Asset type: isometric player character sprite concept
Primary request: Echo, the Shadow Ledger ghost-runner
Subject: slim hooded cyberpunk runner, hidden face, wrist proof device, dark coat, compact silhouette
Style/medium: game-ready sprite concept for 8-direction movement
Composition/framing: top-down isometric view, full body, generous padding
Lighting/mood: cyan rim light, dark blue/black outfit, subtle wet fabric
Constraints: no text, no watermark, readable silhouette at 96px
```

### 4.3 Echo transparent cutout source

```text
Use case: background-extraction
Asset type: transparent sprite source
Primary request: Echo isometric player character cutout for Shadow Ledger
Scene/backdrop: perfectly flat solid #00ff00 chroma-key background for background removal
Subject: same Echo design: hooded cyberpunk runner, wrist proof device, no visible face
Composition/framing: full body, centered, generous padding, no crop
Constraints: background must be one uniform #00ff00 color with no shadows, gradients, floor plane, reflections, or lighting variation; do not use #00ff00 anywhere in the subject; no cast shadow; no text; no watermark
```

### 4.4 Lyra Vale portrait

```text
Use case: stylized-concept
Asset type: dialogue portrait
Primary request: Lyra Vale, former Eidolon analyst and resistance guide
Subject: tired intelligent woman, short asymmetrical hair, cyan glitch artifacts, sharp minimal expression
Style/medium: dark cyberpunk UI portrait
Composition/framing: bust portrait, readable in dialogue box
Lighting/mood: cold monitor light, privacy resistance mood
Constraints: no text, no watermark, no fantasy armor
```

### 4.5 Orin Vesk portrait

```text
Use case: stylized-concept
Asset type: dialogue portrait
Primary request: Orin Vesk, older underground engineer and witness hiding in Neon Clinic
Subject: worn face, cybernetic eye, practical clinic coat, worried but brave expression
Style/medium: grounded cyberpunk character portrait
Composition/framing: bust portrait, UI dialogue framing
Lighting/mood: red medical neon and soft blue proof-device reflection
Constraints: no text, no watermark, not heroic fantasy
```

### 4.6 The Auditor identity

```text
Use case: stylized-concept
Asset type: antagonist UI hologram
Primary request: The Auditor, corporate AI surveillance antagonist for Shadow Ledger
Subject: abstract face made from ledger lines, scan grids, transaction nodes, cold corporate geometry
Style/medium: dark cyberpunk UI hologram
Composition/framing: centered face/symbol, usable as dialogue projection
Lighting/mood: red scanlines, black glass, ominous but elegant
Constraints: no readable text, no watermark, no human body
```

### 4.7 Gate K-9

```text
Use case: stylized-concept
Asset type: isometric interactable game object
Primary request: Gate K-9 public access gate for Shadow Ledger
Subject: compact cyberpunk gate with public red terminal, warning scanner, old ledger plate
Style/medium: 2.5D isometric game asset
Composition/framing: three-quarter isometric, fits one to two tiles
Lighting/mood: wet metal, red surveillance glow
Constraints: no text except optional simple glyphs, no watermark, readable silhouette
```

### 4.8 X-Ray Gate

```text
Use case: stylized-concept
Asset type: isometric interactable game object
Primary request: X-Ray Gate proof terminal for Shadow Ledger
Subject: hidden blue/violet proof terminal embedded beside a city gate, cryptographic ring shape, clean glass light
Style/medium: 2.5D isometric game asset
Composition/framing: three-quarter isometric, fits two tiles
Lighting/mood: blue/violet ZK glow, contrast with dark alley
Constraints: no readable text, no watermark, no fantasy magic
```

### 4.9 Neon Clinic exterior

```text
Use case: stylized-concept
Asset type: isometric building facade
Primary request: Neon Clinic exterior in Null District
Subject: hidden underground clinic entrance, crossed-eye privacy symbol, rain pipes, dim medical neon
Style/medium: isometric cyberpunk game environment asset
Composition/framing: facade and doorway, fits small map block
Lighting/mood: red medical neon, vulnerable but safe
Constraints: no readable text, no watermark, no gore
```

### 4.10 Blind Vault

```text
Use case: stylized-concept
Asset type: isometric interactable game object
Primary request: sealed blind vault for reward commitment scene
Subject: dark metal vault with cryptographic commitment display, sealed reward container, no visible prize
Style/medium: 2.5D isometric game asset
Composition/framing: centered vault, readable at small size
Lighting/mood: blue proof glow mixed with red warning reflections
Constraints: no readable text, no watermark, reward must remain hidden
```

### 4.11 Eidolon drone

```text
Use case: stylized-concept
Asset type: enemy sprite concept
Primary request: Eidolon surveillance drone for Shadow Ledger
Subject: compact hovering city drone, red scanner lens, corporate shell, thin scan cone emitter
Style/medium: game-ready isometric enemy sprite concept
Composition/framing: three-quarter top-down, centered, generous padding
Lighting/mood: red/orange surveillance glow, wet metal
Constraints: no text, no watermark, readable at 80px
```

### 4.12 Badge artwork

```text
Use case: stylized-concept
Asset type: SBT-like badge artwork
Primary request: Shadow Ledger Ghost Signal badge
Subject: proof ring, ghost signal waveform, sealed witness mark, Stellar-inspired abstract star geometry without copying logos
Style/medium: polished digital collectible badge
Composition/framing: square badge icon, centered
Lighting/mood: cyan/violet proof glow on black glass
Text (verbatim): none
Constraints: no official Stellar logo, no readable text, no watermark
```

## 5. Проверка готовности MVP

1. Игра запускается локально.
2. HUD показывает `Shadow Ledger`.
3. Игрок проходит Scene 1 без wallet.
4. Первый public reveal повышает Exposure.
5. Lyra объясняет последствия.
6. Orin выдает credential.
7. Wallet connect появляется только у Stellar Anchor.
8. `start_run` отправляется в Stellar Testnet или показывает clear dev fallback.
9. Witness Gate имеет Reveal и Prove.
10. Reveal ухудшает статус Orin.
11. Prove сохраняет Orin protected.
12. Blind Vault использует commitment.
13. Final Proof собирает private/public inputs.
14. Soroban verifier/registry path проверяет proof или mock-dev path явно помечен.
15. Badge mint происходит только после valid proof/claim.
16. Ending зависит от Exposure и witnessStatus.
17. Повторный nullifier не дает второй claim.
18. Private data не попадает в badge metadata.
19. Desktop/mobile canvas nonblank.
20. README содержит инструкции запуска, deploy contracts и demo route.

## 6. Внешние технические ссылки для проверки перед implementation

- Stellar ZK Proofs on Stellar: https://developers.stellar.org/docs/build/apps/zk
- Stellar smart contract setup: https://developers.stellar.org/docs/build/smart-contracts/getting-started/setup
- Stellar deploy to Testnet: https://developers.stellar.org/docs/build/smart-contracts/getting-started/deploy-to-testnet
- Freighter wallet guide: https://developers.stellar.org/docs/build/guides/freighter
