# AETHERFORGE: RIFT LEGACY v2.1.0 — «Боевой Резонанс» (Director's Cut · Forge 1.20.1)

Масштабная сюжетная кооперативная техномагическая RPG-кампания на **200–300 часов**: **живые ветвящиеся диалоги (`VNDialog`, 63 файла, 10 400+ слов)**, **7 авторских портретов**, **«Кодекс Архитекторов» (`Patchouli`)**, **336 квестов `Heracles` в 16 главах**, **авторское Древо Талантов на 4 ветки (49 узлов)**, **перекаты (`Combat Roll`) + парирование (`Shield Expansion`) + адаптивные кооп-боссы**, **облачная эстафета хоста** и **1-клик авто-апдейтер сборки**.

- **Версия Minecraft:** `1.20.1`
- **Загрузчик:** `Forge 47.4.32`
- **Java:** **Java 17** (Eclipse Temurin / Adoptium 17)
- **ОЗУ:** на ПК с **16+ ГБ ОЗУ** выделяйте **6–8 ГБ** (`6144–8192 МБ`); на ПК с **8 ГБ ОЗУ** — **4.5–5 ГБ** (`4608–5120 МБ`)
- **Состав:** **`201` мод на клиенте / `162` на сервере** ([MODLIST.md](./MODLIST.md), дизайн в [DESIGN.md](./DESIGN.md))

---

## Быстрое скачивание и 1-клик обновление (для друзей)

Перейди в **[Releases → v2.1.0](https://github.com/weyz146/aetherforge-1.20.1/releases/tag/v2.1.0)** или просто запусти **`relay/Aetherforge-Update.bat`**!

| Задача | Что скачать / запустить | Как установить |
| :--- | :--- | :--- |
| **Обновить v2.0 → v2.1 за 15 сек** *(рекомендуется!)* | **`relay/Aetherforge-Update.bat`** | Проверяет каждый мод по SHA-1, докачивает **только новые моды (~25 МБ)** с Google Диска или GitHub/Modrinth, чистит старый мусор и обновляет конфиги/скрипты/квесты **без вайпа и без сброса настроек**. |
| **Prism Launcher** *(чистая установка)* | [`Aetherforge-Rift-Legacy-1.20.1-v2.1.mrpack`](https://github.com/weyz146/aetherforge-1.20.1/releases/download/v2.1.0/Aetherforge-Rift-Legacy-1.20.1-v2.1.mrpack) | Импортируй файл в Prism Launcher — он сам поставит Forge `47.4.32`, скачает все 201 мод и применит конфиги, скрипты, Кодекс, Древо Талантов и 336 квестов. |
| **Любой лаунчер** *(TLauncher, Legacy, официальный)* | [`Aetherforge-Rift-Legacy-1.20.1-v2.1.0-client.zip`](https://github.com/weyz146/aetherforge-1.20.1/releases/download/v2.1.0/Aetherforge-Rift-Legacy-1.20.1-v2.1.0-client.zip) | Установи **Forge 1.20.1-47.4.32** (Java 17), удали старые `mods/`, `config/`, `kubejs/` и распакуй архив в папку игры. |
| **Выделенный сервер / хостинг** | [`Aetherforge-Rift-Legacy-1.20.1-v2.1.0-server.zip`](https://github.com/weyz146/aetherforge-1.20.1/releases/download/v2.1.0/Aetherforge-Rift-Legacy-1.20.1-v2.1.0-server.zip) | Готовая серверная сборка на 162 мода без client-only, с `server.properties` (`online-mode=false`), `ServerCore` и флагами Aikar. |
| **Патч без перекачки модов** *(только конфиги/сюжет)* | [`Aetherforge-Rift-Legacy-1.20.1-v2.1.0-patch.zip`](https://github.com/weyz146/aetherforge-1.20.1/releases/download/v2.1.0/Aetherforge-Rift-Legacy-1.20.1-v2.1.0-patch.zip) | Только `config/`, `kubejs/` и `patchouli_books/` (~10 МБ). |

> **Альтернатива через скрипты из репозитория:** `powershell -ExecutionPolicy Bypass -File .\download_mods.ps1` *(или `-Server`)* / `python3 download_mods.py` *(или `--server`)*.

---

## Что нового в v2.1.0 — «Боевой Резонанс и Оптимизация» (Save-Safe!)

### 1. Обновлённая боёвка, синергия и адаптивные боссы
- **Перекаты и увороты (`Combat Roll`, клавиша `Left Alt`):** рывок с короткой неуязвимостью, шкалой зарядов и зачарованиями.
- **Парирование щитом (`Shield Expansion`):** работает со всеми щитами *Spartan Shields* — своевременный блок парирует удар и оглушает врага.
- **Авторское Древо Талантов «Древо Резонанса Архитекторов» (`Pufferfish's Skills`, клавиша `U`):** 49 узлов в 4 ветках (**Путь Клинка**, **Путь Арканы**, **Путь Хранителя**, **Путь Инженера**) с 4 вершинами, балансом под 6 Актов, опытом за бои/добычу и **Свитком Перековки Талантов (`kubejs:talent_reset_scroll`)** для свободного респека.
- **`Cataclysm: Spellbooks`:** мост между *L_Ender's Cataclysm* и *Iron's Spells 'n Spellbooks* — книги заклинаний, посохи и спеллы из лута великих боссов Cataclysm!
- **Адаптивный кооперативный баланс 30 боссов (`06_coop_combat_scaling.js`):**
  - В соло Акт I остаётся дружелюбным, а у эндгейм-боссов Актов III–VI лёгкая компенсация `+15% HP`.
  - В коопе (2+ игрока рядом) босс получает **+45% HP**, **+8% урона** (до +32%) и анти-станлок за каждого доп. игрока, а на **45% HP** у великих боссов включается телеграфируемая **Фаза Ярости** (12 сек)!
  - За первую победу над каждым из 30 боссов **вся команда рядом получает +1/+2 очка Древа Талантов** (при входе в старый мир очки начисляются ретроактивно!).
  - **«Второе дыхание»** (`PlayerRevive` синергия): при спасении на пороге смерти выдаёт 10 сек *Сопротивления II + Регенерации II + Скорости*.
- **Тренировочный манекен DPS (`MmmMmmMmmMmm`)** + **Оружие за спиной (`YDM's Weapon Master`, клавиша `Y`)** + **Стол Трансмогрификации (`Transmog`)**.

### 2. Удобство геймплея и кооператива (QoL)
- **`Ping Wheel` (СКМ):** 3D-метки прямо в мире («Босс тут!», «Сундук!», «Сюда!»).
- **`Nature's Compass` + `Explorer's Compass`:** поиск любых биомов (Акт I) и данжей/арен боссов (Акт II — открывается Печатью I, которая не тратится!).
- **`Jade Addons`**, **`Leaves Be Gone`**, **`Visual Workbench`**, **`Easy Anvils`**, **`Pick Up Notifier`**, **`Equipment Compare`**, **`ShulkerBoxTooltip`**, **`JEED`**, **`Inventory Profiles Next`**, **`Better Advancements`**, **`RightClickHarvest`**.
- **+6 новых квестов Heracles** (всего **16 глав и 336 квестов**) и исправленная плашка главного меню (`02_vndialog_item_frames.js`).

### 3. Производительность (клиент + хост)
- **`ImmediatelyFast`** (безопасно настроен под `Oculus`, `Embeddium` и `VNDialog`: `hud_batching: false`), **`Noisium`** (быстрый шум генерации мира), **`FastSuite`** (поиск рецептов в 5–10× быстрее), **`Let Me Despawn`** (освобождает мобкап), **`Get It Together, Drops!`** (слияние дропа) — поверх `Embeddium`, `ModernFix`, `FerriteCore`, `Radium`, `ServerCore`, `EntityCulling`, `BadOptimizations` и облегчённого `Sound Physics`.

### 4. Облачная Эстафета Хоста + Авто-Апдейтер (`relay/`)
- **Постоянный адрес игры:** `substrate-vegetarian.tun.ply.gg` · **Simple Voice Chat (UDP):** `substrate-qld.tun.ply.gg:18687`
- **Авто-обновление сборки:** `relay/Aetherforge-Update.bat` (SHA-1 сверка модов с Google Диска или GitHub/Modrinth, автоочистка старых файлов Ashfall, сохранение миров/карты/графики; встроенная автопроверка при запуске `Aetherforge-Host.bat`).
- Подробный гайд: **[relay/ПРОЧИТАЙ_МЕНЯ.txt](./relay/ПРОЧИТАЙ_МЕНЯ.txt)** и **[relay/README.md](./relay/README.md)**.
