# Shadow Ledger: The Chain Is Watching

**Формат:** browser-based isometric dark cyberpunk ZK stealth quest  
**Хакатон:** Stellar Hacks: Real-World ZK  
**Версия документа:** 1.0  
**Дата:** 2026-06-26  
**Цель:** подготовить дизайн-документ, сюжет, механику и технические промты для реализации 10–15 минутного playable demo, где ZK не является декором, а решает реальную внутриигровую проблему: доказать право на действие/награду без раскрытия критической информации врагу.

---

## 0. Короткое резюме

**Shadow Ledger: The Chain Is Watching** — это короткая изометрическая браузерная игра в стиле dark cyberpunk, где игрок попадает в город **Null District**, управляемый корпорацией-наблюдателем **Eidolon**. Eidolon не взламывает кошельки и не ломает смарт-контракты. Ей это не нужно: она читает публичные on-chain события, индексирует их и превращает прозрачность блокчейна в оружие слежки.

Главный игровой конфликт:

> Любое публичное действие на блокчейне становится разведданными.  
> Если игрок раскрывает маршрут, свидетеля, ключ, награду или точный результат — враг реагирует.  
> ZK позволяет доказать право на действие, не выдавая критическую информацию.

Игра начинается без регистрации и без кошелька. Сначала игрок просто ходит по городу, разговаривает с NPC и открывает первую дверь публичным способом. После этого система показывает последствия: дроны обнаруживают игрока, маршруты меняются, союзник предупреждает, что город читает цепь. Затем игрок проходит onboarding в Stellar/Soroban: подключает кошелёк, делает транзакцию `start_run`, генерирует ZK-proof и в конце получает **SBT-like non-transferable badge** на кошелёк.

Главная механика называется **Exposure Level**. Это показатель того, сколько информации игрок уже раскрыл публичному слою. Чем выше Exposure, тем активнее враг: появляются патрули, закрываются маршруты, погибают/исчезают союзники, меняется финальная концовка.

Ключевой выбор в игре:

```txt
Reveal — раскрыть данные публично, быстро открыть проход, но повысить Exposure.
Prove  — сгенерировать ZK-proof, открыть проход приватно, но пройти более сложный flow.
```

Центральный ZK-доказательство доказывает, что:

```txt
1. Игрок получил валидный credential от одного из доверенных свидетелей.
2. Credential принадлежит доверенному Merkle root.
3. Игрок прошёл валидный маршрут квеста.
4. Скрытый score игрока соответствует публичному tier/ending.
5. Награда соответствует заранее опубликованному reward commitment.
6. Nullifier уникален и предотвращает повторный claim.
```

При этом контракт и наблюдатель не узнают:

```txt
какой именно свидетель помог игроку;
какой маршрут он выбрал;
какие точные ответы он дал;
какой точный score получил;
какой rewardId и salt были внутри sealed vault;
полный transcript прохождения.
```

---

## 1. Контекст хакатона и техническая привязка к Stellar

### 1.1 Почему проект подходит под Stellar Hacks: Real-World ZK

Хакатон фокусируется на реальных применениях zero-knowledge на Stellar. Поэтому важно, чтобы проект не просто рассказывал о ZK, а использовал ZK как load-bearing часть механики.

В этом проекте ZK является ядром gameplay:

- без ZK игрок вынужден раскрывать свидетеля, маршрут, reward tier и другие данные;
- раскрытые данные повышают Exposure и позволяют врагу реагировать;
- ZK-proof даёт игроку другой путь: доказать право на проход/claim, не раскрывая приватный playthrough;
- Soroban-контракт проверяет proof и минтит badge только после успешной проверки.

### 1.2 Правильная формулировка про Stellar

Нельзя позиционировать Stellar как “магически приватную сеть”. Корректная формулировка:

> Stellar/Soroban предоставляет ZK-friendly primitives и smart-contract среду, позволяющую строить приложения, где proof генерируется off-chain, а verifier проверяется on-chain.

В проекте это объясняется через образ **X-Ray layer**: Stellar не скрывает всё автоматически, но даёт инструменты для приложений, где можно доказать факт без раскрытия лишних данных.

### 1.3 Технические факты, которые нужно учитывать в README/питче

- Stellar X-Ray / Protocol 25 добавил host functions для ZK-friendly primitives: BN254 и Poseidon/Poseidon2.
- Stellar docs подчёркивают, что эти primitives сами по себе не дают end-to-end private payments; разработчик всё равно должен строить circuit/proof/verifier flow.
- Protocol 26 добавил дополнительные BN254 host functions, чтобы сделать некоторые ZK verification flows дешевле, включая Noir-oriented use cases.
- Soroban smart contracts пишутся на Rust и компилируются в WebAssembly.
- Freighter — браузерный кошелёк Stellar, который можно использовать для подключения пользователя и подписи транзакций из web-приложения.

### 1.4 Рекомендуемая формулировка для сабмита

```txt
Shadow Ledger is an isometric cyberpunk ZK stealth quest built on Stellar. The game turns blockchain transparency into a gameplay threat: every public on-chain action leaks actionable information to the antagonist. Players can either reveal data and increase Exposure, or generate a zero-knowledge proof to prove access rights, quest completion, witness membership, reward eligibility, and one-time claim without revealing the private playthrough. A Soroban verifier contract checks the proof and mints a non-transferable badge on Stellar.
```

---

## 2. Игровая идентичность

### 2.1 Название

**Shadow Ledger: The Chain Is Watching**

Дополнительные варианты, если нужно:

- **Shadow Ledger: X-Ray Gate**
- **Eidolon Index**
- **The Chain Is Watching**
- **Ghost Signal on Stellar**

### 2.2 Жанр

```txt
Isometric dark cyberpunk stealth quest + blockchain/ZK onboarding + narrative puzzle.
```

### 2.3 Длительность

```txt
10–15 минут на одно прохождение.
```

### 2.4 Целевая аудитория

- Web2-пользователи, которым нужно показать blockchain onboarding без перегруза.
- Web3-разработчики и судьи хакатона, которым важно увидеть реальную ZK-механику.
- Люди, которым нравятся короткие атмосферные narrative demos.
- Игроки, которым интересны выборы с последствиями.

### 2.5 Главная фантазия игрока

Игрок — не просто “юзер, подключающий кошелёк”. Он **ghost-runner**, который действует в мире, где публичные данные опасны. Его задача — пройти через город-наблюдатель так, чтобы доказать правду, но не выдать людей, которые ему помогли.

### 2.6 Design pillars

#### 1. Privacy is survival

Приватность не объясняется лекцией. Игрок видит, что раскрытие данных приводит к атаке, смерти союзника, закрытию маршрута или плохой концовке.

#### 2. Reveal vs Prove

Каждая ключевая механика должна иметь две версии:

```txt
Reveal: быстро, понятно, но опасно.
Prove: приватно, безопаснее, но требует proof/wallet/объяснения.
```

#### 3. The chain is honest, the observer is hostile

Блокчейн не злодей. Злодей — тот, кто использует публичность как инструмент слежки.

#### 4. ZK must affect gameplay

ZK должен влиять на:

- патрули;
- маршруты;
- статус союзников;
- концовку;
- reward tier;
- badge metadata.

#### 5. Web2 → Web3 onboarding через драму

Кошелёк подключается не на первом экране, а когда игрок уже понял, зачем ему нужен proof.

---

## 3. Мир игры

### 3.1 Null District

**Null District** — район мегаполиса будущего, построенный поверх старой финансовой инфраструктуры. Все улицы, двери, клиники, рынки, склады и убежища подключены к публичным ledger-событиям. Любое действие оставляет след.

Город выглядит как смесь:

- мокрого неона;
- грязных изометрических переулков;
- висящих кабелей;
- терминалов на стенах;
- дронов-наблюдателей;
- огромных рекламных экранов с пропагандой прозрачности.

Главный лозунг города:

```txt
TRANSPARENCY IS SAFETY.
```

Но игрок постепенно понимает, что в Null District прозрачность стала не безопасностью, а клеткой.

### 3.2 Eidolon Corporation

**Eidolon** — корпорация-наблюдатель, которая управляет городской инфраструктурой.

Она не взламывает блокчейн. Она делает другое:

```txt
читает публичные транзакции;
индексирует события;
связывает адреса с поведением;
строит графы контактов;
предсказывает маршруты;
вычисляет союзников;
перехватывает редкие reward claims;
устраняет свидетелей.
```

Eidolon — это не “хакеры”. Это data intelligence empire.

### 3.3 Большой антагонист: The Auditor

Главный антагонист называется **The Auditor**.

Это не один человек, а гибрид:

```txt
корпоративная AI-система + сеть городских индексов + human executive layer.
```

Для игрока The Auditor проявляется как холодный голос в публичных терминалах.

Фраза The Auditor:

> “A secret is just an unindexed transaction.”

The Auditor считает, что секреты опасны, потому что непредсказуемы. Он хочет построить мир, где каждое действие можно заранее классифицировать.

### 3.4 Человеческое лицо антагониста: Director Veyra Kain

**Veyra Kain** — директор Eidolon Civic Integrity Division. Она появляется в голограммах, городских трансляциях и финальном сообщении.

Её позиция:

> “Люди не теряют свободу от наблюдения. Они теряют свободу, когда скрывают намерения.”

Она не считает себя злодеем. Для неё приватность = угроза порядку.

### 3.5 Stellar X-Ray как легенда мира

В Null District ходит слух о скрытом протоколе сопротивления: **X-Ray Gate**.

Люди говорят:

```txt
X-Ray lets the chain see the truth without showing the wound.
```

Внутри мира это не “магическая сеть”, а набор практик и инструментов:

- commitments;
- Merkle membership;
- nullifiers;
- proof verification;
- selective disclosure;
- minimal public outputs.

Сюжет подводит игрока к Stellar как к инфраструктуре, на которой можно сделать такой proof-based flow.

---

## 4. Персонажи

### 4.1 Игрок: Echo

Кодовое имя: **Echo**.

Echo — курьер данных, который работает в Null District и считает, что публичный ledger защищает его сделки. В начале он не понимает, как публичные события могут вредить людям.

Внутренний конфликт:

```txt
Echo хочет доказать правду, но должен научиться не раскрывать людей, которые помогают ему.
```

### 4.2 Союзник: Lyra Vale

**Lyra Vale** — бывшая аналитик Eidolon. Она сбежала после того, как увидела, как компания использует публичные транзакции для ликвидации “нестабильных социальных узлов”.

Роль в игре:

- объясняет Exposure;
- даёт игроку первый privacy tool;
- ведёт игрока к свидетелю;
- предупреждает о последствиях Reveal;
- помогает собрать final proof.

Характер:

- саркастичная;
- усталая;
- не доверяет публичным словам;
- говорит коротко, как человек, привыкший к перехвату каналов.

Ключевая фраза:

> “Не всё, что истинно, должно быть публичным.”

### 4.3 Свидетель: Orin Vesk

**Orin Vesk** — бывший инженер городского индекса. Он знает координаты X-Ray Gate, но его имя нельзя раскрывать.

Orin живёт в “Neon Clinic” — подпольной медицинской станции, где лечат людей, которых Eidolon пометила как риск.

Он даёт игроку **Witness Credential**.

Суть драмы:

Если игрок раскрывает Orin публично, Eidolon связывает его адрес, клинику и маршрут. Через несколько сцен клиника исчезает с карты. Не обязательно показывать графическое насилие: достаточно показать, что свет погас, дверь опечатана, а Lyra говорит, что Orin больше не отвечает.

Фраза Orin:

> “Я могу быть твоим доказательством. Но не делай меня твоей транзакцией.”

### 4.4 Второстепенные свидетели для расширенной версии

Для MVP достаточно одного Orin. Но если нужно расширение:

1. **Mira “Static” Jo** — продавец радиодеталей, знает старые маршруты.
2. **Father Circuit** — священник машинного культа, хранит Merkle root свидетелей.
3. **Nox Child** — подросток-хакер, который видит цепь как игру.
4. **The Surgeon** — подпольный врач, может стереть публичный след, но за цену.

Для hackathon vertical slice лучше держать один центральный эмоциональный NPC: Orin.

### 4.5 The Drones

Дроны Eidolon не просто враги. Они визуализируют последствия публичности.

Когда игрок раскрывает данные, дроны не “магически появляются”. UI показывает:

```txt
PUBLIC EVENT INDEXED
ROUTE PROBABILITY UPDATED
PATROL DISPATCHED
```

После этого дрон летит именно туда, куда игрок сам себя выдал.

---

## 5. Главная механика: Exposure Level

### 5.1 Что такое Exposure

**Exposure Level** — это шкала от 0 до 100, показывающая, сколько actionable information игрок уже раскрыл наблюдателю.

```txt
0–20   Ghost
21–50  Traceable
51–80  Hunted
81–100 Indexed
```

Exposure — это не просто “уровень тревоги”. Это мера раскрытия данных.

### 5.2 Что повышает Exposure

| Действие | Exposure | Объяснение |
|---|---:|---|
| Публично открыть первую дверь | +20 | Eidolon видит адрес и gateId |
| Раскрыть маршрут | +15 | Патрули меняют маршрут |
| Раскрыть свидетеля | +40 | Свидетель становится целью |
| Раскрыть reward tier | +25 | Охотники пытаются перехватить claim |
| Раскрыть точный score | +10 | Враг строит behavioral profile |
| Повторный публичный claim | +20 | Враг связывает runId и wallet |

### 5.3 Что делает ZK

| ZK-действие | Exposure | Объяснение |
|---|---:|---|
| Prove valid access | +3 | Видно только proof verification |
| Prove witness membership | +5 | Witness identity скрыта |
| Prove reward eligibility | +5 | RewardId и exactScore скрыты |
| Prove one-time claim with nullifier | +2 | Уникальность доказана без раскрытия secret |

### 5.4 Как Exposure влияет на gameplay

#### Ghost: 0–20

- патрули почти не реагируют;
- доступен скрытый маршрут;
- Orin остаётся жив;
- финальный scanner Eidolon не может построить профиль;
- лучшая концовка.

#### Traceable: 21–50

- появляются патрули на главных улицах;
- некоторые NPC нервничают;
- финал всё ещё хороший, если witness не раскрыт;
- badge получает “Trace residue: low/medium”.

#### Hunted: 51–80

- дроны активно патрулируют;
- один маршрут закрывается;
- Orin может исчезнуть, если был раскрыт;
- reward можно забрать, но концовка драматическая.

#### Indexed: 81–100

- The Auditor построил профиль игрока;
- финальная сцена показывает, что город знает стиль прохождения;
- badge имеет compromised ending;
- награда может быть “claimed but burned” или “public badge only”.

### 5.5 Визуальный UI Exposure

Exposure не должен выглядеть как обычный HP bar. Лучше сделать его как “сигнал видимости”.

```txt
[ GHOST SIGNAL ]  12%
```

По мере раскрытия:

```txt
[ TRACEABLE ]     37%
[ HUNTED ]        66%
[ INDEXED ]       91%
```

Дополнительно показывать feed:

```txt
EIDOLON INDEX FEED
- gate:k9 opened by public event
- route probability: east market 74%
- patrol route updated
```

При ZK:

```txt
EIDOLON INDEX FEED
- proof verified
- witness: unknown
- route: unresolved
- actionable data: insufficient
```

---

## 6. Ключевая механика: Reveal vs Prove

### 6.1 Reveal

**Reveal** — быстрый путь. Игрок раскрывает конкретное значение в публичном слое.

Пример:

```txt
Reveal Key A to open Gate K-9.
```

Gameplay effect:

```txt
Gate opens instantly.
Exposure +20.
Eidolon learns gateId, keyId, route probability.
A patrol spawns near the next corridor.
```

### 6.2 Prove

**Prove** — ZK-путь. Игрок не раскрывает секрет. Он доказывает, что обладает валидным секретом/credential/правом.

Пример:

```txt
Prove you own one valid key from the allowed set.
```

Gameplay effect:

```txt
Proof generation animation.
Gate opens after verification.
Exposure +3.
Eidolon sees proof verification but not keyId.
Patrol route remains uncertain.
```

### 6.3 Важный trade-off

Чтобы ZK ощущался честно:

```txt
Reveal = быстрее, проще, но опаснее.
Prove = безопаснее, но требует больше действий.
```

Например, Prove может требовать:

- подключить кошелёк;
- подождать proof generation;
- выбрать, какие данные будут public inputs;
- оплатить/подписать транзакцию verification/claim;
- пройти небольшую puzzle-сцену “private/public split”.

### 6.4 Мини-пазл “Private/Public Split”

Для объяснения ZK без лекций:

Игрок видит терминал с блоками данных:

```txt
witnessId
witnessRoot
routeChoice
rewardCommitment
scoreTier
exactScore
nullifier
rewardSalt
questId
```

Задача: перетащить блоки в две зоны:

```txt
PRIVATE INPUTS
PUBLIC OUTPUTS
```

Правильная раскладка:

```txt
PRIVATE:
- witnessId
- routeChoice
- exactScore
- rewardSalt

PUBLIC:
- witnessRoot
- rewardCommitment
- scoreTier
- nullifier
- questId
```

Если игрок ошибается, игра может объяснить:

```txt
If you publish witnessId, Eidolon can find the witness.
```

Это маленькая, но очень полезная образовательная механика.

---

## 7. 10–15 минутный сценарий прохождения

### Общий маршрут

```txt
Scene 1: Null District entrance — no wallet, basic movement.
Scene 2: First public unlock — unavoidable reveal, first drone reaction.
Scene 3: Lyra contact — explanation of Exposure.
Scene 4: Neon Clinic — meet Orin, receive witness credential.
Scene 5: Wallet gate — connect Stellar wallet, start_run transaction.
Scene 6: X-Ray Gate — Reveal Witness or Prove Witness Membership.
Scene 7: Sealed Vault — hidden reward commitment.
Scene 8: Final Proof Terminal — generate proof and verify on Soroban.
Scene 9: Badge Claim — mint SBT-like badge.
Scene 10: Ending — based on Exposure and witness status.
```

---

## 8. Scene-by-scene design

## Scene 1 — “Rain on the Ledger”

**Duration:** 1–1.5 minutes  
**Goal:** introduce atmosphere and movement without wallet barrier.

### Visual

Изометрическая улица. Дождь, отражения неона, рекламные экраны:

```txt
TRANSPARENCY IS SAFETY
PUBLIC ACTIONS PROTECT PUBLIC ORDER
```

### Gameplay

- WASD/click-to-move.
- Игрок идёт к Gate K-9.
- Никакого кошелька.
- Появляются простые prompt-таблички.

### Dialogue

Lyra ещё не видна. Только городской голос:

```txt
CITY VOICE:
Welcome to Null District.
All civic access is verified through public event logs.
Transparency is safety.
```

### Purpose

Показать нормальность мира: все привыкли к публичному ledger.

---

## Scene 2 — “First Public Signal”

**Duration:** 1.5–2 minutes  
**Goal:** дать игроку первый урок: публичное действие открывает дверь, но раскрывает данные.

### Setup

Игрок подходит к Gate K-9.

UI терминала:

```txt
GATE K-9
Access method: Public reveal
Required: show key fragment
```

Пока ZK-option недоступен. Это scripted mistake.

Игрок нажимает:

```txt
Reveal Key Fragment
```

### Result

Дверь открывается.

Через 3–5 секунд экран мигает:

```txt
PUBLIC SIGNAL DETECTED
EIDOLON HAS READ YOUR TRANSACTION
KEY FRAGMENT: A-17
GATE: K-9
PREDICTED ROUTE: EAST MARKET
PATROL ROUTE UPDATED
EXPOSURE +20
```

Появляется дрон и сканирует улицу.

### Gameplay consequence

- игрок должен пройти за контейнеры или обойти дрона;
- маршрут слегка меняется;
- Exposure UI появляется впервые.

### Lyra contact

После ухода от дрона игрок получает приватное сообщение:

```txt
LYRA:
You just told the city where you are.

ECHO:
It was just an access transaction.

LYRA:
No. It was a map.
```

---

## Scene 3 — “Lyra’s Warning”

**Duration:** 1–1.5 minutes  
**Goal:** объяснить идею информационной войны.

### Visual

Игрок входит в маленький подземный узел с CRT-мониторами. Lyra появляется как glitch-hologram.

### Dialogue

```txt
LYRA:
Eidolon doesn't break chains.
It reads them.

ECHO:
A public ledger is supposed to prove truth.

LYRA:
Truth, yes.
Intent, route, allies, reward, weakness — also yes.

ECHO:
So what do I do?

LYRA:
Stop revealing. Start proving.
```

### Gameplay

Lyra добавляет в HUD два понятия:

```txt
Reveal: show the secret.
Prove: prove the statement.
```

### Purpose

Игрок понимает, что дальше будут осознанные выборы.

---

## Scene 4 — “The Witness in Neon Clinic”

**Duration:** 2 minutes  
**Goal:** создать эмоциональную ставку и дать witness credential.

### Setup

Lyra отправляет игрока в Neon Clinic.

```txt
LYRA:
There's a witness who knows the X-Ray Gate.
His name is Orin Vesk.
Do not put his name on-chain.
```

### Visual

Клиника в переулке. Красный неон. Пациенты без имён. На дверях символ перечёркнутого глаза.

### Orin dialogue

```txt
ORIN:
Lyra sent you?

ECHO:
I need the way to Stellar Core.

ORIN:
Then you need a witness.
But listen carefully.
I can be your proof.
Do not make me your transaction.
```

Orin даёт:

```txt
Witness Credential
- secret witness token
- membership in trusted witness root
- route clue to X-Ray Gate
```

### Gameplay

Игрок получает item:

```txt
Witness Credential: sealed
```

UI объясняет:

```txt
This credential can be revealed publicly or used privately in a proof.
```

### Dramatic foreshadowing

Orin:

```txt
ORIN:
Eidolon killed three people last month without touching a wallet.
They only followed the graph.
```

---

## Scene 5 — “Stellar Anchor”

**Duration:** 1.5–2 minutes  
**Goal:** ввести wallet connect не как барьер, а как сюжетную необходимость.

### Setup

Игрок подходит к X-Ray Gate. Терминал говорит:

```txt
X-RAY GATE
Public key anchor required.
Connect Stellar wallet to continue.
```

### UX

Кнопка:

```txt
Connect Stellar Wallet
```

После подключения:

```txt
Wallet connected: G...4F2
```

Далее:

```txt
Start Run on Stellar
```

Транзакция вызывает Soroban contract:

```txt
start_run(player, quest_id, run_commitment)
```

### Narrative explanation

Lyra:

```txt
LYRA:
The chain needs to know you're a participant.
It doesn't need to know what you're carrying.
```

### Purpose

Пользователь впервые взаимодействует с кошельком, но уже понимает зачем.

---

## Scene 6 — “The Witness Gate”

**Duration:** 2–3 minutes  
**Goal:** главный эмоциональный выбор Reveal vs Prove.

### Setup

Gate требует:

```txt
Prove you have a valid witness.
```

UI показывает две опции:

```txt
[Reveal Witness]
Fast. Public. Exposure +40.

[Generate ZK Proof]
Private. Verify membership. Exposure +5.
```

### If player chooses Reveal

Терминал:

```txt
WITNESS: ORIN VESK
STATUS: ACCEPTED
GATE OPEN
EXPOSURE +40
```

Через несколько секунд:

```txt
EIDOLON INDEXED WITNESS IDENTITY
NEON CLINIC LOCATION CORRELATED
```

Позже Lyra сообщает:

```txt
LYRA:
Orin's clinic just went dark.
You gave them a name.
```

Клиника на карте становится закрытой/погасшей.

### If player chooses Prove

Запускается мини-пазл private/public split.

После correct flow:

```txt
GENERATING PROOF...
PRIVATE WITNESS SEALED
PUBLIC ROOT CONFIRMED
VERIFYING ON STELLAR...
PROOF VALID
GATE OPEN
EXPOSURE +5
```

Eidolon scanner:

```txt
WITNESS: UNKNOWN
ROOT: VALID
ACTIONABLE DATA: INSUFFICIENT
```

Lyra:

```txt
LYRA:
Good. The city saw the proof.
It didn't see the person.
```

### Why this scene matters

Это центральный момент игры. Игрок впервые видит, что ZK не “технологический термин”, а способ не предать союзника.

---

## Scene 7 — “The Blind Vault”

**Duration:** 1.5–2 minutes  
**Goal:** показать hidden reward через commitment.

### Setup

Игрок входит в подземное хранилище. Там 3 sealed vault.

```txt
VAULT A
Commitment: 0x91f...a20
Reward: hidden

VAULT B
Commitment: 0x22c...9ee
Reward: hidden

VAULT C
Commitment: 0x7fd...301
Reward: hidden
```

### Gameplay

Игрок выбирает один vault. Он не видит награду.

UI:

```txt
The reward was committed before your claim.
You can prove it matches the commitment without revealing the salt.
```

### Reveal vs Prove

Если Reveal:

```txt
Reward tier revealed early.
Exposure +25.
Ledger Rats alerted.
```

Если Prove:

```txt
Reward commitment verified.
Reward remains sealed until claim.
Exposure +5.
```

### Enemy scanner moment

Reveal case:

```txt
EIDOLON SCANNER:
REWARD TIER: RARE
INTERCEPTION ROUTE: VAULT EXIT
```

Prove case:

```txt
EIDOLON SCANNER:
REWARD: COMMITTED
TIER: UNRESOLVED
INTERCEPTION ROUTE: NONE
```

---

## Scene 8 — “Final Proof Terminal”

**Duration:** 2 minutes  
**Goal:** объединить все ZK-компоненты в финальный proof.

### Setup

Игрок подходит к terminal:

```txt
FINAL CLAIM REQUIRES:
- valid witness membership
- valid route completion
- valid reward commitment
- score threshold passed
- unique nullifier
```

### UX

Большая кнопка:

```txt
Generate Final Proof
```

UI показывает визуальную схему:

```txt
PRIVATE INPUTS
- witnessId
- routeChoices
- exactScore
- rewardId
- rewardSalt
- secretRunSeed

PUBLIC OUTPUTS
- questId
- witnessRoot
- rewardCommitment
- scoreTier
- endingId
- nullifier
```

### Narrative

The Auditor interrupts:

```txt
THE AUDITOR:
Every proof leaves a trace.

LYRA:
Yes. But not every trace is a confession.
```

### Result

После успешной транзакции:

```txt
SOROBAN VERIFIER RESPONSE:
proof_valid: true
nullifier_unused: true
quest_active: true
badge_mint_authorized: true
```

---

## Scene 9 — “Badge Claim”

**Duration:** 1 minute  
**Goal:** Web3 reward completion.

### UI

```txt
Claim Shadow Ledger Badge
```

Badge metadata:

```json
{
  "name": "Shadow Ledger: Ghost Signal",
  "questId": "shadow-ledger-001",
  "ending": "Ghost Signal",
  "scoreTier": "Rare",
  "exposureTier": "Ghost",
  "witnessStatus": "Protected",
  "proofVerified": true,
  "proofHash": "0x...",
  "transcriptHash": "0x..."
}
```

### Important design decision

Badge не должен публично хранить exact answers, witnessId, exactScore или full route. Он хранит только публичную, безопасную часть результата.

---

## Scene 10 — Ending

**Duration:** 1–2 minutes  
**Goal:** показать последствия выбора.

The Auditor делает финальное сканирование.

Если игрок использовал ZK:

```txt
QUERYING PUBLIC LEDGER...
PROOF FOUND
WITNESS: UNKNOWN
ROUTE: UNKNOWN
REWARD: COMMITTED
ACTIONABLE DATA: NONE
```

Если игрок раскрывал всё:

```txt
QUERYING PUBLIC LEDGER...
WITNESS: ORIN VESK
ROUTE: EAST MARKET
REWARD: RARE
BEHAVIOR PROFILE: PROTECTIVE / RISK-TAKING
ACTION: ARCHIVE TARGET
```

---

## 9. Четыре концовки

Концовка зависит от:

```txt
Exposure Level
witnessProtected boolean
usedZkAtWitnessGate boolean
usedZkAtVault boolean
scoreTier
routeChoices
```

### Ending 1 — Ghost Signal

**Условия:**

```txt
Exposure <= 20
witnessProtected = true
usedZkAtWitnessGate = true
usedZkAtVault = true
proofVerified = true
```

**Сюжет:**

Echo получает badge и исчезает из индекса. Orin жив. Lyra говорит, что впервые за долгое время Eidolon увидела правду, но не смогла превратить её в оружие.

**Финальная фраза:**

```txt
The city saw the proof.
It did not see the path.
```

**Badge title:**

```txt
Shadow Ledger: Ghost Signal
```

**Tone:** лучшая, почти победная концовка.

---

### Ending 2 — Silent Trace

**Условия:**

```txt
Exposure 21–50
witnessProtected = true
proofVerified = true
```

**Сюжет:**

Игрок проходит квест и защищает Orin, но часть маршрута была раскрыта. Eidolon не может доказать, кто именно помог Echo, но теперь знает примерный район и стиль движения.

**Финальная фраза:**

```txt
You escaped the index, but not the shadow of it.
```

**Badge title:**

```txt
Shadow Ledger: Silent Trace
```

**Tone:** хорошая, но с тревожным оттенком.

---

### Ending 3 — Blood on the Ledger

**Условия:**

```txt
Exposure 51–80
witnessProtected = false
proofVerified = true
```

**Сюжет:**

Игрок получает награду, но Orin исчезает. Клиника погашена. Lyra говорит, что proof может спасти данные, но не может отменить уже раскрытую связь.

**Финальная фраза:**

```txt
You proved the truth.
But you revealed the person.
```

**Badge title:**

```txt
Shadow Ledger: Blood on the Ledger
```

**Tone:** драматическая концовка с моральным последствием.

---

### Ending 4 — Indexed

**Условия:**

```txt
Exposure >= 81
или игрок почти всё прошёл через Reveal
proofVerified может быть true/false в зависимости от MVP
```

**Сюжет:**

Игрок завершает путь, но The Auditor строит его полный профиль. Его маршрут, стиль решений, reward interest и social graph теперь в системе. Badge есть, но он выглядит как предупреждение.

**Финальная фраза The Auditor:**

```txt
You reached the core.
Thank you for the map.
```

**Badge title:**

```txt
Shadow Ledger: Indexed
```

**Tone:** плохая концовка. Игрок понял технологию слишком поздно.

---

## 10. Уникальные gameplay-механики на 10 минут

### 10.1 Public Chain Feed

На экране есть маленькая панель, которая показывает, что именно увидел публичный наблюдатель.

Reveal пример:

```txt
PUBLIC EVENT
player: G...4F2
gate: K-9
key: A-17
route prediction: east market
```

Prove пример:

```txt
PUBLIC EVENT
proof: valid
root: witnessRoot#02
nullifier: 0xabc...
witness: unknown
route: unresolved
```

Задача feed: игрок должен прямо видеть разницу между “public data” и “public proof”.

### 10.2 Eidolon Scanner

После каждого крупного действия The Auditor пытается интерпретировать данные.

```txt
SCANNER ANALYSIS
ACTIONABLE DATA: HIGH / LOW / NONE
```

Если actionable data высокая — появляются дроны.

### 10.3 Exposure-Reactive Map

Карта меняется в зависимости от Exposure:

- при низком Exposure открывается тихий route через maintenance tunnels;
- при среднем появляются дроны у market exit;
- при высоком закрывается clinic route;
- при critical exposure включаются прожекторы.

### 10.4 Witness Life State

У Orin есть состояние:

```txt
protected
at_risk
disappeared
```

Если игрок раскрывает witness identity:

```txt
witnessState = at_risk
```

Через одну сцену:

```txt
if Exposure >= 50 and witnessRevealed:
  witnessState = disappeared
```

### 10.5 Private/Public Split Puzzle

Образовательный puzzle, где игрок руками разделяет данные на:

```txt
Private Inputs
Public Outputs
```

Это делает ZK понятным без математики.

### 10.6 Sealed Vault Commitment

Игрок выбирает vault по commitment, а не по видимой награде.

Потом финальный proof доказывает:

```txt
Poseidon(rewardId, rewardSalt, questId) == rewardCommitment
```

### 10.7 Nullifier Moment

После claim игра может показать:

```txt
Nullifier registered.
This proof cannot be reused.
```

В dev/demo режиме можно добавить кнопку “Try claim again”, которая покажет:

```txt
Claim rejected: nullifier already used.
```

Это очень хорошо для хакатонного demo.

---

## 11. ZK-механика: какую реальную проблему решает proof

### 11.1 Проблема

В браузерной игре нельзя доверять клиенту. Но если отправить весь playthrough в смарт-контракт, игрок раскроет:

```txt
свидетеля;
маршрут;
ответы;
точный score;
награду;
поведенческий профиль.
```

В мире игры это опасно, потому что Eidolon использует публичные данные для атаки.

### 11.2 Решение

Игрок отправляет не playthrough, а proof.

Контракт узнаёт:

```txt
Да, игрок выполнил условия.
Да, свидетель валиден.
Да, score достаточный.
Да, reward commitment корректен.
Да, claim уникален.
```

Но контракт не узнаёт:

```txt
кто свидетель;
какой точный маршрут;
какие ответы;
какой exact score;
какой reward salt;
какие приватные причины дают право на claim.
```

### 11.3 ZK statement

Полная формулировка:

```txt
I know private values witnessId, witnessSecret, witnessMerklePath,
routeChoices, dialogueChoices, exactScore, rewardId, rewardSalt,
and secretRunSeed such that:

1. Hash(witnessId, witnessSecret) is a member of the trusted witness Merkle root.
2. routeChoices and dialogueChoices form a valid quest path.
3. calculateScore(routeChoices, dialogueChoices) = exactScore.
4. exactScore maps to the public scoreTier.
5. endingId is consistent with the private choices and exposure bucket.
6. Poseidon(rewardId, rewardSalt, questId) = rewardCommitment.
7. Poseidon(playerWalletHash, questId, secretRunSeed) = nullifier.
```

### 11.4 Private inputs

```txt
witnessId
witnessSecret
witnessMerklePath
routeChoices[]
dialogueChoices[]
exactScore
rewardId
rewardSalt
secretRunSeed
```

### 11.5 Public inputs

```txt
questId
playerWalletHash
witnessRoot
rewardCommitment
scoreTier
endingId
exposureTier
nullifier
```

### 11.6 Circuit constraints

```txt
computedWitnessLeaf = Poseidon(witnessId, witnessSecret)
assert MerkleVerify(computedWitnessLeaf, witnessMerklePath, witnessRoot)

computedScore = calculateScore(routeChoices, dialogueChoices)
assert computedScore == exactScore
assert tierFromScore(exactScore) == scoreTier

computedEnding = endingFromChoices(routeChoices, dialogueChoices, exposureTier)
assert computedEnding == endingId

computedRewardCommitment = Poseidon(rewardId, rewardSalt, questId)
assert computedRewardCommitment == rewardCommitment

computedNullifier = Poseidon(playerWalletHash, questId, secretRunSeed)
assert computedNullifier == nullifier
```

### 11.7 What the Soroban contract checks

```txt
1. proof is valid;
2. quest is active;
3. rewardCommitment exists in QuestRegistry;
4. nullifier has not been used;
5. badge has not already been minted for this quest/player/nullifier;
6. public ending/tier metadata is allowed;
7. mint badge;
8. mark nullifier as used.
```

---

## 12. Stellar/Soroban architecture

### 12.1 High-level architecture

```txt
Browser Client
  Next.js / React
  PixiJS isometric scene
  Tailwind UI overlays
  Freighter wallet integration
  ZK proof generation trigger

Optional Backend / Prover Service
  session seed generation
  reward witness serving
  proof generation if browser proving is too heavy
  encrypted transcript storage

ZK Layer
  Noir circuit or Circom circuit
  witness generation
  proof generation
  public inputs encoding

Stellar Layer
  Soroban QuestRegistry contract
  Soroban Verifier contract
  Badge/SBT-like contract
  Stellar Testnet
```

### 12.2 MVP smart contracts

#### Contract 1: QuestRegistry

Responsibilities:

```txt
- store quest config;
- store witness root;
- store reward commitments;
- start player runs;
- record used nullifiers;
- authorize badge mint after proof verification.
```

Suggested methods:

```rust
pub fn init_quest(
    env: Env,
    admin: Address,
    quest_id: u32,
    witness_root: BytesN<32>,
    reward_commitments: Vec<BytesN<32>>,
    verifier: Address,
    badge_contract: Address
)

pub fn start_run(
    env: Env,
    player: Address,
    quest_id: u32,
    run_commitment: BytesN<32>
)

pub fn verify_and_claim(
    env: Env,
    player: Address,
    quest_id: u32,
    proof: Bytes,
    public_inputs: QuestPublicInputs
)

pub fn is_nullifier_used(
    env: Env,
    nullifier: BytesN<32>
) -> bool
```

#### Contract 2: ZkVerifier

Responsibilities:

```txt
- verify generated ZK proof;
- return boolean result to QuestRegistry.
```

Suggested method:

```rust
pub fn verify(
    env: Env,
    proof: Bytes,
    public_inputs: QuestPublicInputs
) -> bool
```

For production-quality submission, this should be a real generated verifier or a Stellar-compatible verifier implementation. For early UI development, a mock verifier can exist only behind `DEMO_MOCK_PROOF=true` and must be clearly separated from the real verifier path.

#### Contract 3: BadgeContract

Responsibilities:

```txt
- mint non-transferable badge;
- store public badge metadata;
- block transfers;
- expose badge lookup by player/quest.
```

Suggested methods:

```rust
pub fn mint_badge(
    env: Env,
    to: Address,
    quest_id: u32,
    ending_id: u32,
    score_tier: u32,
    exposure_tier: u32,
    witness_status: u32,
    proof_hash: BytesN<32>,
    transcript_hash: BytesN<32>
)

pub fn get_badge(
    env: Env,
    player: Address,
    quest_id: u32
) -> BadgeMetadata

pub fn transfer(...) {
    panic!("NON_TRANSFERABLE")
}
```

### 12.3 Badge metadata model

```ts
export type BadgeMetadata = {
  name: string;
  questId: string;
  ending: "Ghost Signal" | "Silent Trace" | "Blood on the Ledger" | "Indexed";
  scoreTier: "Common" | "Rare" | "Legendary";
  exposureTier: "Ghost" | "Traceable" | "Hunted" | "Indexed";
  witnessStatus: "Protected" | "At Risk" | "Disappeared";
  proofVerified: true;
  proofHash: string;
  transcriptHash: string;
  mintedAtLedger?: number;
};
```

Do not store:

```txt
exact answers;
exact route;
witnessId;
rewardSalt;
secretRunSeed;
private transcript.
```

---

## 13. Frontend architecture

### 13.1 Recommended stack

```txt
Next.js latest stable
React latest stable
TypeScript
Tailwind CSS
PixiJS 8
Zustand or lightweight state machine
@stellar/stellar-sdk
Freighter API
Noir/Circom proof generation integration
```

### 13.2 Folder structure

```txt
src/
  app/
    page.tsx
    layout.tsx
  components/
    hud/
      ExposureMeter.tsx
      ChainFeed.tsx
      WalletPanel.tsx
      ProofPanel.tsx
      DialogueBox.tsx
      ChoiceModal.tsx
      BadgeModal.tsx
    game/
      GameCanvas.tsx
      PixiStage.tsx
  game/
    engine/
      createPixiApp.ts
      camera.ts
      input.ts
      collisions.ts
      isometric.ts
    scenes/
      Scene01_RainOnLedger.ts
      Scene02_PublicSignal.ts
      Scene03_LyraWarning.ts
      Scene04_NeonClinic.ts
      Scene05_StellarAnchor.ts
      Scene06_WitnessGate.ts
      Scene07_BlindVault.ts
      Scene08_FinalProof.ts
      Scene09_BadgeClaim.ts
    systems/
      exposureSystem.ts
      chainFeedSystem.ts
      dialogueSystem.ts
      questStateMachine.ts
      enemyDirector.ts
      walletGateSystem.ts
      proofSystem.ts
    data/
      dialogues.ts
      questConfig.ts
      mapObjects.ts
      endings.ts
  stellar/
    freighter.ts
    rpc.ts
    contracts.ts
    tx.ts
  zk/
    publicInputs.ts
    witness.ts
    generateProof.ts
    verifyProofLocal.ts
  store/
    useGameStore.ts
    useWalletStore.ts
    useQuestStore.ts
  types/
    game.ts
    stellar.ts
    zk.ts
```

### 13.3 Game state model

```ts
export type ExposureTier = "ghost" | "traceable" | "hunted" | "indexed";

export type WitnessState = "unknown" | "protected" | "at_risk" | "disappeared";

export type QuestPhase =
  | "intro"
  | "first_public_signal"
  | "lyra_warning"
  | "neon_clinic"
  | "wallet_gate"
  | "witness_gate"
  | "blind_vault"
  | "final_proof"
  | "badge_claim"
  | "ending";

export type GameState = {
  questId: string;
  phase: QuestPhase;
  exposure: number;
  exposureTier: ExposureTier;
  witnessState: WitnessState;
  walletAddress?: string;
  runStarted: boolean;
  runCommitment?: string;
  selectedVaultCommitment?: string;
  usedZkAtWitnessGate: boolean;
  usedZkAtVault: boolean;
  publicReveals: string[];
  privateChoices: {
    routeChoice?: number;
    dialogueChoices: number[];
    witnessId?: number;
    exactScore?: number;
    rewardId?: number;
    rewardSalt?: string;
    secretRunSeed?: string;
  };
  publicOutputs: {
    witnessRoot?: string;
    rewardCommitment?: string;
    scoreTier?: number;
    endingId?: number;
    nullifier?: string;
  };
};
```

### 13.4 Exposure system pseudo-code

```ts
export function applyReveal(type: RevealType, state: GameState): GameState {
  const delta = revealExposureDelta[type];
  const nextExposure = Math.min(100, state.exposure + delta);

  return {
    ...state,
    exposure: nextExposure,
    exposureTier: getExposureTier(nextExposure),
    publicReveals: [...state.publicReveals, type],
  };
}

export function applyProof(type: ProofType, state: GameState): GameState {
  const delta = proofExposureDelta[type];
  const nextExposure = Math.min(100, state.exposure + delta);

  return {
    ...state,
    exposure: nextExposure,
    exposureTier: getExposureTier(nextExposure),
  };
}
```

### 13.5 Enemy director pseudo-code

```ts
export function updateEnemyDirector(state: GameState): EnemyPlan {
  if (state.exposure >= 81) {
    return {
      patrolDensity: "high",
      closeRoutes: ["market_exit", "clinic_backdoor"],
      scannerMode: "profile_player",
    };
  }

  if (state.exposure >= 51) {
    return {
      patrolDensity: "medium",
      closeRoutes: ["market_exit"],
      scannerMode: "predict_route",
    };
  }

  if (state.exposure >= 21) {
    return {
      patrolDensity: "low",
      closeRoutes: [],
      scannerMode: "trace_signal",
    };
  }

  return {
    patrolDensity: "minimal",
    closeRoutes: [],
    scannerMode: "insufficient_data",
  };
}
```

---

## 14. Dialogue samples

### 14.1 First public signal

```txt
CITY TERMINAL:
Gate K-9 requires public access verification.

ECHO:
Public is safe enough.

[Player clicks Reveal]

SYSTEM:
PUBLIC SIGNAL DETECTED.
EIDOLON HAS READ YOUR TRANSACTION.

LYRA:
You just told the city where you are.

ECHO:
It was only a key.

LYRA:
A key is a location. A location is a route. A route is a person waiting at the end.
```

### 14.2 Orin warning

```txt
ORIN:
The chain is not the enemy.
The eyes around it are.

ECHO:
You want me to hide the truth?

ORIN:
No. I want you to prove the truth without turning me into evidence.
```

### 14.3 Witness gate

```txt
GATE:
Witness credential required.

OPTION A:
Reveal Witness Identity.

OPTION B:
Generate Zero-Knowledge Proof.

LYRA:
If you reveal him, the gate opens.
So does his grave.
```

### 14.4 The Auditor

```txt
THE AUDITOR:
All citizens leave patterns.
All patterns become policy.
All policy becomes peace.

LYRA:
Peace is not the absence of secrets.
It's the absence of predators.
```

### 14.5 Final proof

```txt
THE AUDITOR:
You cannot move without leaving data.

ECHO:
I don't need to leave the data.
Only the proof.
```

### 14.6 Best ending

```txt
LYRA:
The city saw the proof.
It didn't see Orin.
It didn't see your route.
It didn't see what you carried.

ECHO:
But it accepted the claim.

LYRA:
That's the point.
```

---

## 15. Visual design direction

### 15.1 Mood

```txt
Dark cyberpunk, wet asphalt, neon reflections, harsh corporate UI, blue/purple ZK layer, red/orange public surveillance layer.
```

### 15.2 Color language

- Public/Eidolon layer: red, orange, amber, warning white.
- ZK/Stellar/X-Ray layer: cold blue, violet, cyan, clean glass effects.
- Neutral city: grey, black, dirty green, deep navy.
- Witness/safe zones: dim warm light, soft medical neon.

### 15.3 UI language

Reveal UI:

```txt
sharp corners;
warning stripes;
aggressive broadcast animation;
red scanlines;
```

Prove UI:

```txt
thin lines;
field diagrams;
minimal public outputs;
soft X-Ray pulse;
private inputs blur/lock animation;
```

### 15.4 Required visual screens

1. Main isometric city view.
2. Public chain feed overlay.
3. Reveal/Prove decision modal.
4. Private/Public Split puzzle.
5. Wallet connect overlay.
6. Proof generation overlay.
7. Soroban verification overlay.
8. Badge mint modal.
9. Ending screen.

---

## 16. Audio and atmosphere

### 16.1 Sound design

- Rain loop.
- Distant drones.
- Neon hum.
- Public transaction broadcast: harsh beep, radio burst.
- ZK proof generation: low clean pulse, rising synth.
- Verification success: crystalline chime.
- Exposure increase: distorted scanner ping.

### 16.2 Music

- Slow dark ambient intro.
- Minimal stealth rhythm after first public signal.
- Tense drone during Witness Gate.
- Clean optimistic layer during final proof if Exposure low.
- Distorted ending motif if Indexed.

---

## 17. Technical implementation prompts

This section contains direct prompts for Codex or another coding agent. They are written to be copy-pasteable.

---

### Prompt 1 — Master implementation prompt

```txt
You are building a hackathon-ready browser game called “Shadow Ledger: The Chain Is Watching”.

Goal:
Create a 10–15 minute isometric dark cyberpunk narrative stealth quest that demonstrates a real ZK use case on Stellar/Soroban. The central mechanic is “Reveal vs Prove”: revealing public blockchain data increases Exposure and lets the antagonist react, while generating a ZK proof allows the player to prove access/eligibility without revealing sensitive details.

Stack:
- Next.js latest stable with App Router
- React + TypeScript
- Tailwind CSS
- PixiJS 8 for the isometric game scene
- Zustand or a small explicit state machine for game state
- @stellar/stellar-sdk for Stellar RPC/contract interactions
- Freighter wallet integration
- Soroban Rust contracts in a /contracts workspace
- ZK circuit folder using Noir or Circom

Core gameplay:
1. Start without wallet.
2. Player opens first gate with a mandatory public reveal.
3. Exposure increases and Eidolon drone reacts.
4. Lyra explains that public blockchain events leak actionable information.
5. Player meets Orin, a witness who gives a private witness credential.
6. Player connects Stellar wallet at the X-Ray Gate.
7. Player calls start_run on a Soroban QuestRegistry contract.
8. Player chooses Reveal Witness or Generate ZK Proof.
9. Reveal increases Exposure and marks Orin at risk.
10. Prove generates/uses a ZK proof of witness membership without revealing witnessId.
11. Player selects a sealed vault represented by rewardCommitment.
12. Final proof proves valid witness, valid quest path, score tier, reward commitment, and unique nullifier.
13. Soroban contract verifies proof and mints a non-transferable badge.
14. Ending depends on Exposure and witness status.

Important:
- Do not make ZK decorative. It must control gameplay and contract claim authorization.
- Keep exact answers, route, witnessId, rewardSalt, exactScore private.
- Public outputs should include questId, witnessRoot, rewardCommitment, scoreTier, endingId, exposureTier, nullifier.
- Implement a mock proof mode only as a clearly separated dev/demo fallback. The codebase must also contain the intended real proof integration path.
- Provide README, setup instructions, and a 2–3 minute demo script.

Deliverables:
- working Next.js app
- playable PixiJS vertical slice
- clear game state and Exposure system
- wallet connect UI
- contract interaction layer
- Soroban contract stubs or implementations
- ZK circuit stub or implementation
- badge claim UI
- ending screens
```

---

### Prompt 2 — Project setup

```txt
Create a clean monorepo for Shadow Ledger.

Structure:
/apps/web - Next.js frontend
/contracts - Soroban Rust contracts
/zk - Noir or Circom circuits
/docs - README, architecture, demo script

Frontend requirements:
- TypeScript strict mode
- Tailwind CSS
- PixiJS 8
- Zustand for state
- ESLint + Prettier
- clear path aliases
- no unnecessary UI frameworks unless needed

Create initial pages:
- / route with GameScreen
- GameCanvas component for PixiJS
- HUD components: ExposureMeter, ChainFeed, DialogueBox, WalletPanel, ProofPanel, BadgeModal

Add a README with:
- project overview
- how ZK is used
- how Stellar is used
- setup instructions
- environment variables
- demo flow
```

---

### Prompt 3 — PixiJS isometric scene

```txt
Implement a PixiJS 8 isometric game scene for Shadow Ledger, set in the dark cyberpunk city district called Null District.

Requirements:
- Use an isometric tile coordinate helper: isoToScreen(x, y), screenToIso(x, y)
- Create a small map with these zones:
  1. Rain Street intro
  2. Gate K-9
  3. Lyra Hideout
  4. Neon Clinic
  5. X-Ray Gate
  6. Blind Vault room
  7. Final Proof Terminal
- Use placeholder vector/Graphics art first: tiles, walls, terminals, doors, drones, player.
- Add simple player movement by click-to-move or WASD.
- Add collision boxes for walls and gates.
- Add interactable objects with labels.
- The map should visually react to Exposure:
  - exposure >= 20: spawn first drone near Gate K-9
  - exposure >= 50: add patrol near Market Exit
  - exposure >= 80: add red scanner lights and close one route
- Keep game logic separated from rendering.
```

---

### Prompt 4 — Quest state machine

```txt
Implement the quest state machine for Shadow Ledger.

Quest phases:
- intro
- first_public_signal
- lyra_warning
- neon_clinic
- wallet_gate
- witness_gate
- blind_vault
- final_proof
- badge_claim
- ending

State fields:
- exposure number 0–100
- exposureTier: ghost | traceable | hunted | indexed
- witnessState: unknown | protected | at_risk | disappeared
- walletAddress optional
- runStarted boolean
- selectedVaultCommitment optional
- usedZkAtWitnessGate boolean
- usedZkAtVault boolean
- proofVerified boolean
- badgeMinted boolean
- publicReveals array
- privateChoices object
- publicOutputs object

Implement actions:
- revealFirstGate()
- meetLyra()
- receiveWitnessCredential()
- connectWallet(address)
- startRun(runCommitment)
- revealWitness()
- proveWitness()
- selectVault(commitment)
- revealVaultReward()
- proveVaultReward()
- generateFinalProof()
- verifyProof()
- claimBadge()
- computeEnding()

Add unit tests for exposure tiers and ending calculation.
```

---

### Prompt 5 — Exposure and enemy response system

```txt
Implement the Exposure system.

Exposure deltas:
- first_public_gate: +20
- reveal_route: +15
- reveal_witness: +40
- reveal_reward_tier: +25
- reveal_exact_score: +10
- proof_access: +3
- proof_witness_membership: +5
- proof_reward_eligibility: +5
- proof_nullifier_claim: +2

Exposure tiers:
- 0–20: ghost
- 21–50: traceable
- 51–80: hunted
- 81–100: indexed

Effects:
- ghost: minimal patrols, witness safe
- traceable: low patrols
- hunted: medium patrols, route closures
- indexed: high patrols, scanner lights, compromised ending

Implement ChainFeed entries for each event. Each entry should show what Eidolon learned.

Example reveal entry:
PUBLIC EVENT: Witness identity revealed. Eidolon learned: witnessId, clinic location, route correlation. Exposure +40.

Example proof entry:
PROOF VERIFIED: Witness membership valid. Eidolon learned: witnessRoot, nullifier. Witness identity unknown. Exposure +5.
```

---

### Prompt 6 — Dialogue system

```txt
Build a dialogue system for Shadow Ledger.

Requirements:
- DialogueBox component with speaker name, text, continue button
- support for branching choices
- choices can trigger quest actions
- data-driven dialogues stored in /game/data/dialogues.ts
- support for conditional lines based on exposure and witnessState

Implement key scenes:
1. City intro voice
2. Lyra warning after first public signal
3. Orin witness dialogue
4. Witness Gate choice
5. Blind Vault explanation
6. The Auditor interruption
7. Ending dialogues for four endings

Keep the tone dark cyberpunk, concise, emotionally sharp.
```

---

### Prompt 7 — Private/Public Split puzzle

```txt
Implement a small educational ZK puzzle called Private/Public Split.

UI:
- Show draggable data chips:
  witnessId, witnessRoot, routeChoice, rewardCommitment, scoreTier, exactScore, nullifier, rewardSalt, questId
- Two drop zones:
  PRIVATE INPUTS
  PUBLIC OUTPUTS

Correct mapping:
PRIVATE:
- witnessId
- routeChoice
- exactScore
- rewardSalt

PUBLIC:
- witnessRoot
- rewardCommitment
- scoreTier
- nullifier
- questId

If player puts a chip in the wrong zone, show a short explanation.
Example:
"Publishing witnessId lets Eidolon locate the witness. Keep it private and prove membership instead."

After completion:
- trigger proveWitness or proveVaultReward depending on context
- add ChainFeed entry showing proof verified and sensitive fields hidden
```

---

### Prompt 8 — Freighter wallet integration

```txt
Integrate Freighter wallet into the Next.js app.

Requirements:
- Detect whether Freighter is available.
- Connect and retrieve public key.
- Display shortened wallet address.
- Support Stellar Testnet.
- Provide clear error states: wallet missing, user rejected, wrong network, transaction failed.
- Expose functions:
  connectWallet(): Promise<string>
  signAndSubmitStartRun(runCommitment): Promise<TxResult>
  signAndSubmitClaim(proof, publicInputs): Promise<TxResult>

UX:
- Wallet connection must appear only at the X-Ray Gate, not on the first screen.
- Explain in UI: "The chain needs your public key to verify your run. It does not need your private route."
```

---

### Prompt 9 — Soroban QuestRegistry contract

```txt
Create a Soroban Rust contract called QuestRegistry.

Responsibilities:
- initialize quest config
- store witnessRoot
- store rewardCommitments
- start player runs
- verify final proof by calling verifier contract or mock verifier in dev
- check used nullifier
- mark nullifier as used
- call BadgeContract to mint badge

Data structures:
QuestConfig:
- quest_id: u32
- witness_root: BytesN<32>
- reward_commitments: Vec<BytesN<32>>
- verifier: Address
- badge_contract: Address
- active: bool

Run:
- player: Address
- quest_id: u32
- run_commitment: BytesN<32>
- started_ledger: u32

PublicInputs:
- quest_id: u32
- player_wallet_hash: BytesN<32>
- witness_root: BytesN<32>
- reward_commitment: BytesN<32>
- score_tier: u32
- ending_id: u32
- exposure_tier: u32
- witness_status: u32
- nullifier: BytesN<32>
- transcript_hash: BytesN<32>

Methods:
- init_quest
- start_run
- verify_and_claim
- is_nullifier_used

Security requirements:
- player.require_auth() where needed
- reject inactive quest
- reject unknown reward commitment
- reject reused nullifier
- reject invalid proof
- ensure badge minted only once per nullifier
```

---

### Prompt 10 — Non-transferable badge contract

```txt
Create a Soroban Rust contract for a non-transferable quest badge.

Requirements:
- Mint badge only when called by authorized QuestRegistry.
- Store metadata by player + quest_id.
- Prevent transfers.
- Return badge metadata to frontend.

Metadata:
- quest_id
- ending_id
- score_tier
- exposure_tier
- witness_status
- proof_hash
- transcript_hash
- minted_ledger

Do not store private route, exact answers, exactScore, witnessId, rewardSalt, secretRunSeed.

Add tests:
- authorized mint succeeds
- unauthorized mint fails
- duplicate mint fails
- transfer fails
```

---

### Prompt 11 — ZK circuit

```txt
Implement the ZK circuit for Shadow Ledger quest completion using Noir or Circom.

The circuit should prove:
1. The player knows a witness credential that belongs to a trusted witness Merkle root.
2. The player's private route and dialogue choices form a valid quest path.
3. The private score maps to the public scoreTier.
4. The public endingId is consistent with private choices and exposureTier.
5. The selected reward matches the public rewardCommitment.
6. The nullifier is correctly derived from playerWalletHash, questId, and secretRunSeed.

Private inputs:
- witnessId
- witnessSecret
- witnessMerklePath
- routeChoices[]
- dialogueChoices[]
- exactScore
- rewardId
- rewardSalt
- secretRunSeed

Public inputs:
- questId
- playerWalletHash
- witnessRoot
- rewardCommitment
- scoreTier
- endingId
- exposureTier
- nullifier

Use Poseidon for:
- witness leaf
- reward commitment
- nullifier

Output:
- proof
- public inputs encoded for the Soroban verifier

Include test vectors:
- valid proof
- invalid witness path
- invalid score tier
- wrong reward salt
- reused/nullifier case handled at contract level
```

---

### Prompt 12 — Proof generation integration

```txt
Implement the frontend proof generation integration.

Requirements:
- Build witness object from current game state.
- Compute public inputs.
- Generate proof via chosen ZK stack.
- Show progress UI:
  1. Collecting private inputs
  2. Sealing witness
  3. Generating proof
  4. Encoding public inputs
  5. Sending verification transaction
- On success, update proofVerified = true.
- On failure, show explainable error.

Important:
- Provide a clearly marked DEMO_MOCK_PROOF mode for UI development.
- Real proof path must remain visible in code and documented.
- Do not claim mock proof is real in README or demo.
```

---

### Prompt 13 — Ending system

```txt
Implement four endings based on exposure and witnessState.

Ending rules:
1. Ghost Signal:
   exposure <= 20 && witnessState === "protected" && usedZkAtWitnessGate && usedZkAtVault

2. Silent Trace:
   exposure <= 50 && witnessState === "protected" && proofVerified

3. Blood on the Ledger:
   exposure <= 80 && witnessState === "disappeared" && proofVerified

4. Indexed:
   exposure >= 81 || publicReveals.length >= 3

Each ending should show:
- title
- short cinematic text
- Chain Scanner final report
- badge preview metadata
- replay button
- link to transaction/explorer if available
```

---

### Prompt 14 — Hackathon README and demo video

```txt
Create a hackathon-ready README for Shadow Ledger.

Must include:
- one-liner
- problem statement
- how gameplay demonstrates ZK
- why Stellar/Soroban is used
- ZK statement
- private inputs vs public inputs
- smart contract architecture
- how to run locally
- how to deploy contracts
- how to run proof generation
- how to connect Freighter wallet
- demo video link placeholder
- limitations and future work

Also create /docs/demo-video-script.md with a 2–3 minute script:
0:00–0:20: Game premise
0:20–0:45: First public reveal and enemy reaction
0:45–1:15: Witness drama
1:15–1:45: Wallet connect and start_run
1:45–2:15: Generate ZK proof and verify on Stellar
2:15–2:45: Claim badge and show ending
2:45–3:00: Explain why ZK is load-bearing
```

---

## 18. Asset generation prompts

### 18.1 Overall art prompt

```txt
Create an isometric dark cyberpunk browser game scene for Shadow Ledger, set in the city district called Null District. Wet asphalt, dense neon reflections, corporate surveillance screens, small alleys, drones, rain, high contrast lighting. The mood is oppressive but stylish. Use a 2.5D isometric camera, readable gameplay silhouettes, no photorealism, game-ready concept art, clean shapes, strong composition. The world has two visual systems: red/orange public surveillance overlays and blue/violet zero-knowledge X-Ray overlays.
```

### 18.2 Player character prompt

```txt
Create a small isometric cyberpunk runner character named Echo. Dark hooded coat, slim silhouette, small glowing device on wrist, no visible face, readable from top-down isometric view, game sprite concept, 8-direction movement compatible, dark blue and black outfit with subtle cyan highlights.
```

### 18.3 Lyra prompt

```txt
Create a glitch hologram portrait of Lyra Vale, a former corporate data analyst turned resistance guide. Dark cyberpunk style, tired eyes, short asymmetrical hair, cyan glitch artifacts, minimal expression, intelligent and sharp, UI dialogue portrait, transparent background.
```

### 18.4 Orin prompt

```txt
Create a character portrait for Orin Vesk, an older underground engineer and witness hiding in a neon clinic. Worn face, cybernetic eye, medical neon lighting, worried but brave expression, dark cyberpunk mood, not heroic fantasy, grounded human drama, UI dialogue portrait.
```

### 18.5 The Auditor prompt

```txt
Create a visual identity for The Auditor, a corporate AI antagonist that watches public blockchain events. No human body, abstract surveillance face made of ledger lines, red scanlines, cold corporate typography, ominous but elegant, dark cyberpunk UI hologram.
```

### 18.6 Gate and vault prompt

```txt
Create an isometric cyberpunk access gate and sealed vault for a blockchain/ZK game. The gate has a public red terminal and a hidden blue X-Ray proof terminal. The vault displays a cryptographic commitment instead of a visible reward. Dark metal, neon reflections, clean game asset, readable from isometric camera.
```

---

## 19. Demo video structure

### 0:00–0:20 — Hook

Show city and first line:

```txt
In Null District, the blockchain is public.
The enemy reads everything.
```

Narration:

```txt
Shadow Ledger is a 10-minute isometric ZK stealth quest built on Stellar.
```

### 0:20–0:50 — Public reveal consequence

Show first gate reveal. Drone appears.

Narration:

```txt
The player starts without a wallet. The first public action opens a gate, but also leaks route data to Eidolon.
```

### 0:50–1:20 — Witness drama

Show Orin.

Narration:

```txt
A witness can help the player reach the X-Ray Gate, but revealing his identity on-chain puts him in danger.
```

### 1:20–1:50 — Wallet connect and start_run

Show Freighter connect and start_run transaction.

Narration:

```txt
The wallet appears only after the player understands why proof matters. The Soroban contract records the run without learning the private route.
```

### 1:50–2:25 — ZK proof

Show Private/Public Split puzzle and proof generation.

Narration:

```txt
The player proves witness membership, quest completion, reward eligibility and unique claim without revealing witnessId, exact route, exact score or reward salt.
```

### 2:25–2:50 — Verification and badge

Show Soroban verification and badge.

Narration:

```txt
The Soroban verifier checks the proof and authorizes a non-transferable badge.
```

### 2:50–3:00 — Core message

Show ending scanner:

```txt
WITNESS: UNKNOWN
ROUTE: UNKNOWN
ACTIONABLE DATA: NONE
```

Narration:

```txt
The chain verifies truth. The enemy does not get the map.
```

---

## 20. MVP scope and cutlines

### Must-have for hackathon

```txt
1. Playable 10-minute vertical slice.
2. Exposure Level system.
3. Reveal vs Prove choice.
4. Witness Gate with emotional consequence.
5. Wallet connect.
6. start_run transaction or at least contract interaction on Stellar testnet.
7. ZK circuit/proof path.
8. Soroban verifier/verification flow.
9. Badge claim.
10. Four endings.
11. README and demo video.
```

### Should-have

```txt
1. Real Noir/Circom proof generated from game state.
2. Real Soroban verifier contract.
3. Explorer links in UI.
4. Sealed Vault commitment flow.
5. Nullifier duplicate claim demo.
```

### Could-have

```txt
1. Multiple witnesses.
2. More complex enemy patrol AI.
3. Procedural map effects.
4. Encrypted transcript URI.
5. Additional badges for different endings.
```

### Cut if time is short

```txt
1. Complex combat.
2. Inventory beyond witness credential and vault.
3. Multiple maps.
4. Advanced animations.
5. Full NPC branching.
```

---

## 21. Risk analysis

### Risk 1: ZK becomes decorative

Mitigation:

- Make proof required for best ending.
- Make proof required for badge claim.
- Show that Reveal causes enemy reaction.
- Explain private/public inputs in UI.

### Risk 2: Browser client is untrusted

Reality:

ZK proves that provided private inputs satisfy the circuit. It does not magically prove that a human honestly played a browser game unless the game has trusted anchors.

Mitigation for MVP:

- `start_run` on-chain records start.
- reward commitments are pre-registered.
- nullifier prevents duplicate claim.
- circuit validates path/score consistency.
- optional backend issues session seed or signed quest events.

README should honestly state:

```txt
The MVP demonstrates proof-based private quest completion. A production game would add server-issued signed events, anti-tamper checks, and stronger witness generation to prevent full client-side forgery.
```

### Risk 3: Real proof integration is too heavy

Mitigation:

- Build UI and contract architecture first.
- Keep mock proof only for UI development.
- Implement a minimal real circuit:
  - Merkle membership;
  - reward commitment;
  - nullifier;
  - simple score threshold.
- Avoid complex route validation if time is short.

### Risk 4: Too much game scope

Mitigation:

- One map.
- One witness.
- One vault room.
- One final proof.
- Four text-driven endings.

---

## 22. README skeleton

```md
# Shadow Ledger: The Chain Is Watching

Shadow Ledger is an isometric cyberpunk ZK stealth quest built on Stellar.

## Problem

Public blockchain actions are verifiable, but they can also leak actionable information: identity, route, reward, social graph, and intent. In the game world, Eidolon weaponizes this transparency.

## Solution

Players can either reveal sensitive data or generate a zero-knowledge proof that proves access rights, witness membership, quest completion, reward eligibility, and unique claim without revealing the private playthrough.

## Why Stellar

Stellar/Soroban provides a smart-contract environment and ZK-friendly primitives such as BN254 and Poseidon/Poseidon2, enabling applications where proofs are generated off-chain and verified on-chain.

## ZK Statement

The player proves that:
- they know a witness credential in the trusted witness Merkle root;
- their private choices form a valid quest path;
- their private score maps to the public score tier;
- their hidden reward matches the public commitment;
- their nullifier is unique.

Without revealing:
- witnessId;
- route choices;
- exact answers;
- exact score;
- reward salt;
- full transcript.

## Architecture

- Next.js + React + TypeScript
- PixiJS isometric game layer
- Freighter wallet integration
- Soroban QuestRegistry contract
- ZK verifier contract
- Non-transferable badge contract
- Noir/Circom proof generation

## Demo Flow

1. Start without wallet.
2. Public reveal opens a gate but increases Exposure.
3. Meet Orin, the witness.
4. Connect Stellar wallet at X-Ray Gate.
5. Generate ZK proof instead of revealing Orin.
6. Select sealed vault.
7. Verify final proof on Soroban.
8. Claim non-transferable badge.
9. Ending depends on Exposure.

## Setup

...

## Limitations

This hackathon MVP demonstrates proof-based private quest completion. A production version would add stronger anti-tamper protections and server-issued signed quest events.
```

---

## 23. Suggested development order

### Day 1: Game skeleton

- Next.js setup.
- PixiJS scene.
- Player movement.
- Basic map.
- Dialogue box.
- Exposure meter.

### Day 2: Quest flow

- Implement scenes 1–6.
- Add Reveal/Prove modal.
- Add ChainFeed.
- Add witness state and endings.

### Day 3: Wallet and contracts

- Freighter connect.
- Soroban contract stubs.
- start_run transaction.
- badge mock UI.

### Day 4: ZK circuit

- Minimal circuit:
  - witness membership;
  - score threshold;
  - reward commitment;
  - nullifier.
- Generate proof locally or via prover.

### Day 5: Verifier and claim

- Wire proof to contract verification.
- Claim badge.
- Add nullifier duplicate prevention.

### Day 6: Polish

- Visual pass.
- Sound pass.
- Ending screens.
- README.
- Demo video script.

### Day 7: Submission

- Record 2–3 minute video.
- Push public repo.
- Verify setup instructions.
- Prepare DoraHacks project description.

---

## 24. DoraHacks submission description

```txt
Shadow Ledger: The Chain Is Watching is a playable ZK onboarding quest built on Stellar. The game turns public blockchain transparency into a real gameplay threat: a corporate observer reads public on-chain events to infer the player's route, allies, reward and intent. The player can either reveal data and increase Exposure, or generate a zero-knowledge proof to prove access and reward eligibility without revealing the private playthrough.

The project uses a ZK circuit to prove witness membership, quest completion, score tier, reward commitment and unique nullifier. A Soroban verifier contract checks the proof and authorizes a non-transferable badge. The badge records the public outcome while keeping sensitive details private.

The goal is to make ZK understandable through gameplay: the chain verifies truth, but the enemy does not get the map.
```

---

## 25. References to include in README/docs

Use official sources when possible:

- Stellar ZK Proofs docs: https://developers.stellar.org/docs/build/apps/zk
- Stellar Privacy docs: https://developers.stellar.org/docs/build/apps/privacy
- Stellar X-Ray / Protocol 25 announcement: https://stellar.org/blog/developers/announcing-stellar-x-ray-protocol-25
- Stellar Protocol 26 / Yardstick post: https://stellar.org/blog/foundation-news/yardstick-stellar-protocol-26
- Soroban smart contracts overview: https://developers.stellar.org/docs/build/smart-contracts/overview
- Freighter wallet docs: https://developers.stellar.org/docs/build/guides/freighter
- Stellar JS SDK docs: https://stellar.github.io/js-stellar-sdk/

---

## 26. Final design statement

**Shadow Ledger** should not feel like a lecture about ZK.

It should feel like this:

```txt
You opened a door publicly.
The city found you.

You revealed a witness.
The city killed the signal.

You proved without revealing.
The city saw the truth.
But it did not get the map.
```

That is the emotional core of the game.

The technology is not separate from the story. The story is about why the technology matters.
