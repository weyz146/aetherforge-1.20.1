# AETHERFORGE: RIFT LEGACY v1.0.1 — Сюжетная техномагическая сборка (Forge 1.20.1)

Долгая кооперативная RPG-кампания на **80–150+ часов**, объединяющая **индустрию, магию, 6 измерений, 15+ боссов и полноценную книгу квестов на русском языке** — с комфортным стартом без душного хардкора на спавне.

- **Версия Minecraft:** `1.20.1`
- **Загрузчик:** `Forge 47.4.32`
- **Java:** **Java 17** (Eclipse Temurin / Adoptium 17)
- **ОЗУ:** на ПК с **16+ ГБ ОЗУ** выделяйте **6–8 ГБ** (`6144–8192 МБ`); на ПК с **8 ГБ ОЗУ** выделяйте **4.5–5 ГБ** (`4608–5120 МБ`) и закрывайте тяжёлые вкладки браузера (благодаря `ModernFix dynamic_resources` + `FerriteCore` + `Embeddium` сборка запускается и на 8 ГБ ПК!)
- **Состав:** `166` модов на клиенте / `135` на сервере (полный каталог в [`MODLIST.md`](./MODLIST.md), подробный дизайн кампании и баланса в [`DESIGN.md`](./DESIGN.md))
- **Книга квестов:** **Heracles** — **9 глав и 91 квест** (Пролог, 5 сюжетных Актов, Справочник Инженера, Гримуар Архимага, Уют/Кухня/Бестиарий)

---

## Быстрое скачивание (для друзей)

Перейди в раздел **[Releases → v1.0.1](https://github.com/weyz146/aetherforge-1.20.1/releases/tag/v1.0.1)** и выбери нужный вариант:

| Твой лаунчер | Что скачать | Как установить |
| :--- | :--- | :--- |
| **Prism Launcher** *(рекомендуется)* | [`Aetherforge-Rift-Legacy-1.20.1-v1.0.mrpack`](https://github.com/weyz146/aetherforge-1.20.1/releases/download/v1.0.1/Aetherforge-Rift-Legacy-1.20.1-v1.0.mrpack) *(141 КБ)* | Импортируй файл в Prism Launcher — он сам поставит Forge `47.4.32`, скачает все 166 модов и применит конфиги, скрипты KubeJS и книгу квестов. |
| **Любой лаунчер** *(TLauncher, Legacy, MultiMC, официальный и др.)* | [`Aetherforge-Rift-Legacy-1.20.1-v1.0.1-client.zip`](https://github.com/weyz146/aetherforge-1.20.1/releases/download/v1.0.1/Aetherforge-Rift-Legacy-1.20.1-v1.0.1-client.zip) *(~612 МБ)* | Установи профиль **Forge 1.20.1-47.4.32** на **Java 17**, очисти старую папку `mods/` и распакуй содержимое архива (`mods/`, `config/`, `kubejs/`) в папку игры. |
| **Выделенный сервер / хостинг** | [`Aetherforge-Rift-Legacy-1.20.1-v1.0.1-server.zip`](https://github.com/weyz146/aetherforge-1.20.1/releases/download/v1.0.1/Aetherforge-Rift-Legacy-1.20.1-v1.0.1-server.zip) *(~532 МБ)* | Готовая серверная сборка на 135 модов без client-only, с `server.properties` (`online-mode=false`), флагами Aikar и скриптами запуска. |

> **Альтернатива (если клонируешь репозиторий):**
> - На Windows (даже без Python): `powershell -ExecutionPolicy Bypass -File .\download_mods.ps1` *(или с `-Server`)*
> - Через Python (Win / macOS / Linux): `python3 download_mods.py` *(или с `--server`)*
>
> **Важно по ОЗУ:** на ПК с **16+ ГБ ОЗУ** ставь **6144–8192 МБ**, на ПК с **8 ГБ ОЗУ** — **4608–5120 МБ** (4.5–5 ГБ), и обязательно выбери **Java 17**!

---

## Что внутри сборки

### 1. Пять сюжетных Актов и чёткая цель
Века назад Архитекторы Эфира создали **Эфирокузню** — реактор, соединивший шестерни и ману. Катастрофа **Великого Разлома** расколола миры и разбросала **4 Печати** по аренам древних хранителей.
- **Акт I — Осколки Старого Мира:** *Create* (латунный век), вход в *Ars Nouveau*, *Iron's Spells* и *Botania*, портал в **The Twilight Forest** (Нага и Лич) → **Печать I: Резонатор Маны**.
- **Акт II — Бронза, Мана и Небеса:** промежуточная индустрия **Thermal Series**, поезда *Steam 'n' Rails*, заводы опыта *Enchantment Industry*, *Ars Creo*, Террасталь, **Кузница Гефеста**, небеса **The Aether**, глубокий *Twilight Forest* и **Игнис** (*Cataclysm*) → **Печать II: Солнечное Ядро**.
- **Акт III — Глубины и Машины:** тяжёлая промышленность **Mekanism**, цифровая сеть **Applied Energistics 2** с техномагическими мостами (*Ars Énergistique*, *Applied Botanics*, *Applied Mekanistics*), **Страж Гайи**, **The Undergarden**, **Alex's Caves** и **Левиафан / Древний Останок** → **Печать III: Протокол Предвестника**.
- **Акт IV — Эхо Катастрофы:** ядерный реактор деления, **Антиматерия**, *Mekasuit*, мифическая перековка *Apotheosis*, **Слитки Эфирия**, измерение **Otherside** (*Deeper and Darker*), **The Harbinger** и **Ender Guardian** → **Печать IV: Матрица Разлома**.
- **Акт V — Эфирокузня (+ Постгейм):** объединение всех 4 Печатей в **✦ Сердце Эфирокузни ✦** и открытие творческих постгейм-трофеев для мегабазы!

### 2. Умный баланс без духоты и гринда
- **Без хардкорного спавна:** дома вас защищает *Мегафакел (TorchMaster)*, при смерти вещи лежат в *Corpse*, а разнообразная еда *Farmer's Delight* + *Spice of Life: Onion* дарит постоянные бонусные сердца.
- **Каталитические Печати (KubeJS):** Печати Актов **не тратятся** (`.keepIngredient`) при крафте машинных рамок *Thermal*, стальных корпусов *Mekanism* и контроллера *AE2* — не нужно гриндить одного босса 30 раз!
- **Индивидуальный лут:** в сундуках стоит *Lootr* (у каждого друга свой лут), а с ключевых боссов через *LootJS* гарантированно падает по `2` сюжетных трофея.

### 3. Оптимизация под 6–8 ГБ ОЗУ
*Embeddium*, *Oculus* (шейдеры по желанию), *Rubidium Extra*, *Sodium Dynamic Lights*, *ModernFix* (`dynamic_resources=true`), *FerriteCore*, *Radium*, *Entity Culling*, *MemoryLeakFix*, *BadOptimizations*, *Dynamic FPS*, *Clumps*, *AI Improvements*, *Alternate Current*, *ServerCore*, *Packet Fixer*, *Chunky*, *spark*.

---

## Как играть вместе (бесплатно, локальный хост, без лицензии)

В клиентскую сборку уже встроены **`e4mc`**, **`Voice Bridge for e4mc`** и **`LAN World Plug-n-Play (mcwifipnp)`**:

1. **Хост** (ПК желательно с 16+ ГБ ОЗУ, чтобы выделить игре 7–8 ГБ) создаёт обычный одиночный мир (сложность **Обычная / Normal**).
2. После входа в мир хост нажимает `Esc → Открыть для сети (Open to LAN)`.
3. В расширенном меню *LAN World Plug-n-Play* хост обязательно выставляет:
   - **Online Mode:** `OFF` *(отключает проверку лицензии — пускает всех друзей)*;
   - **Allow Flight:** `ON` *(чтобы джетпаки, дирижабли и магический полёт не кикали игроков)*.
4. После нажатия **Открыть мир для сети** в чате появится адрес вида `xxxx.e4mc.link`.
5. **Друзья** заходят через **Сетевая игра → Прямое подключение** по этому адресу.
   - Проксимити голосовой чат *Simple Voice Chat* заработает автоматически через *Voice Bridge for e4mc* (без проброса портов и VPN!).
   - *Совет хосту:* для плавной игры при включённых читах можно один раз прогенерировать мир вокруг спавна командами `/chunky radius 1500` и `/chunky start`.

### Выделенный сервер (если решите перенести мир на хостинг/VPS)
В папке [`server/`](./server/) уже лежит `server.properties` (`online-mode=false`, `allow-flight=true`, `difficulty=normal`), флаги Aikar под 6–8 ГБ ОЗУ (`user_jvm_args.txt`) и скрипты запуска (`install_forge_server.sh`, `start.sh`, `start.bat`). Для *Simple Voice Chat* на выделенном сервере откройте UDP-порт `24454`.

---

## Структура репозитория

```text
aetherforge-1.20.1/
├── Aetherforge-Rift-Legacy-1.20.1-v1.0.mrpack  # Пакет для Prism Launcher / автоскачивания
├── download_mods.py                            # Скачивание модов (Python: Win/macOS/Linux)
├── download_mods.ps1                           # Скачивание модов на Windows без Python
├── DESIGN.md                                   # Полный дизайн-документ 5 Актов и баланса
├── MODLIST.md                                  # Каталог всех 166 модов с версиями
├── README.md                                   # Это руководство
├── overrides/
│   ├── config/
│   │   ├── modernfix-mixins.properties         # Оптимизация памяти под 6–8 ГБ ОЗУ
│   │   ├── sparsestructures.json5              # Разнос данжей и структур без наложений
│   │   ├── heracles/                           # Книга квестов: groups.txt + 91 JSON-квест
│   │   └── paxi/datapacks/aetherforge_chronicles/ # 6 вех достижений кампании
│   └── kubejs/
│       ├── startup_scripts/01_aetherforge_items.js
│       ├── server_scripts/00_aetherforge_config.js
│       ├── server_scripts/01_technomagic_recipes.js
│       ├── server_scripts/02_boss_loot.js
│       ├── server_scripts/03_story_events.js
│       └── client_scripts/01_aetherforge_tooltips.js
└── server/                                     # server.properties, Aikar JVM flags, start.sh/.bat
```
