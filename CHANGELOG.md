# 📜 История обновлений — AETHERFORGE: RIFT LEGACY

Все обновления начиная с `v2.0.0` являются **100% Save-Safe** — существующий мир и прогресс игроков сохраняются без вайпа благодаря движку миграции [`05_world_migration.js`](./overrides/kubejs/server_scripts/05_world_migration.js).

---

## `v2.2.3` — «Кристальная Чёткость» *(Текущая)*
- **HD-сглаживание шрифта `Philosopher` через `Modern UI 3.12.0.1` (только клиент):**
  - Подключён полноценный FreeType/OpenGL-рендер текста с истинным сглаживанием (`antiAliasing`), дробным кернингом (`linearMetrics`), точным расчётом DPI в 2D (`computeDeviceFontSize`) и SDF-масштабированием (`allowSDFTextIn2D`) — буквы `Л`, `М`, `П`, `Т` больше не «рвутся» ванильным `GL_NEAREST` и выглядят на уровне *Genshin Impact*.
  - Встроено полное семейство из 4 оригинальных начертаний (`Regular`, `Bold`, `Italic`, `BoldItalic`) — жирный текст и курсив рендерятся настоящими начертаниями `Philosopher`, без искусственного размазывания.
  - 100% совместимость с `Oculus 1.8.0` (`useTextShadersInWorld = false`, `linearSamplingA8Atlas = true`), `Legendary Tooltips` (`tooltip.enable = false`), `ImmediatelyFast 1.5.7` (`font_atlas_resizing = false`) и иконками *Simply Swords* (`defaultFontBehavior = ONLY_EXCLUDE`).
- **Нативная тема *Heracles* (`assets/heracles/theme.json`):** заголовки вроде «Группы», вкладки, статусы и тосты книги квестов переведены на читаемую палитру *Звёздного Золота* (`#F2D28B`) и *Лунного Серебра* (`#F3F0FF`) вместо тёмно-серого текста на тёмном фоне.
- **Полировка кнопок меню (`widgets.png`):** боковые аметистовые самоцветы смещены на `2px` ближе к краю (`x=4` / `w-5`), чтобы длинные подписи вроде «Открыть для сети» имели чистый отступ.

---

## `v2.2.2` — «Философия Формы»
- **Единый шрифт `Philosopher` (вайб *Genshin Impact*) по всей сборке:**
  - Установлен на `minecraft:default`, `minecraft:uniform` (*Кодекс Архитекторов / Patchouli*, *Botania*, *Ars Nouveau*, *Create Ponder*) и `supplementaries:antiquable` с `6× oversample` и сохранением всех 11 кастомных иконок *Simply Swords*.
- **Орнаментальный интерфейс «Мистическая Аркана v2» (`110` текстур):**
  - Добавлены звёздно-золотые и аметистовые угловые филиграни, центральные арканные навершия, звёздно-каменная микротекстура и мягкий градиент на окнах Vanilla, *AE2* (36 экранов), *JEI*, *Heracles*, *Sophisticated Backpacks/Storage*, *Iron's Spells 'n Spellbooks*, *Farmer's Delight*, *Tom's Simple Storage*, *Transmog* и *Waystones*.
  - Новые резные кнопки меню с боковыми самоцветами, золотисто-аметистовый хотбар, переработанный HUD (`icons.png`: эфирно-аметистовая шкала опыта, серебряные щитки брони, кристаллические сердечки, резной прицел) и украшенные полосы боссов (`bars.png`).
- **Анимированные `.mcmeta`-артефакты:** 12 ключевых артефактов сборки (*Эфирофон*, *Сердце Эфирной Кузницы*, *Корона Сингулярности*, *Ядро Хроноса*, *Квантовая Матрица*, 4 *Печати*, *Свиток Перековки*, *Сферы*) получили плавное 8-кадровое интерполированное арканное сияние.
- **Витрина репозитория GitHub:** широкоформатный баннер, галерея героев, схема прогрессии Актов, `CHANGELOG.md` и компактные сворачиваемые гайды.

---

## `v2.2.1` — «Центр Версий и Защита Мира»
- **Авторский Forge 1.20.1 мод [`Aetherforge Version Checker`](./mod-src/aetherforge-checker/):**
  - Фоновая проверка GitHub Releases API в Главном меню (0 мс задержки) + кнопка версии справа вверху (`✓ v2.2.x` / пульсирующая `▲ Обновить!`).
  - Кастомный экран **Центра Версии** в стиле «Мистическая Аркана» (клик в меню или команда `/afversion`) с прокручиваемым Changelog и кнопкой **«Обновить и выйти»** (автозапуск `Aetherforge-Update.bat`).
  - Двусторонняя сверка версий клиент ↔ сервер при подключении с Toast и кликабельным уведомлением в чате.
- **Облачная Эстафета `Relay v2.2.2`:**
  - Защита общего мира от даунгрейда (`world_meta.json`): блокирует запуск нового облачного мира на старом клиенте.
  - Явная версия `relay_version` в шапках, проверка версий в `Setup-Relay.bat` и автономный 1-файловый бутстраппер `Aetherforge-Update.bat` (`2.3 КБ`) с интерактивным меню (`[1]` Relay + Сборка, `[2]` Только сборка, `[3]` Только Relay, `[4]` Сменить папку).
- **Исправления совместимости:** `ImmediatelyFast` обновлён до `1.5.7+1.20.4-forge` (поддержка `Oculus 1.8.0`), удалён несовместимый с `Cataclysm 3.31` аддон `cataclysm_spellbooks` и лишняя `azurelib`.

---

## `v2.2.0` — «Гармония Формы и Духа»
- **Полная русская локализация (`48` модов, `5 000+` новых строк):** переведены *Heracles*, *VNDialog*, *Xaero's World Map*, *Open Parties & Claims*, *Mowzie's Mobs*, *Simply Swords* (`2 380` ключей), *Forbidden & Arcanus*, *Thermal Dynamics*, *Tom's Storage*, *Nether's Delight*, *Spice of Life: Onion*, *Ping Wheel*, *Shield Expansion*, *Transmog*, *TrashSlot*, *Enchantment Descriptions*, *Comforts*, *FallingTree*, *Embeddium/Sodium*, *Pufferfish's Skills & Attributes*, *Inventory Profiles Next* и др.; русский язык включён по умолчанию.
- **5 Сфер Развития персонажа (`U`, `95` талантов):** отдельные сбалансированные вкладки *Боевое Мастерство*, *Арканное Искусство*, *Инженерия и Ремесло*, *Путешественник* и *Очаг и Алхимия* со своими фонами, цветами линий и анти-спам XP-триггерами в KubeJS.
- **Самообновляемый `Aetherforge-Relay` и лёгкие релизы GitHub** (отказ от тяжёлых `client.zip`/`server.zip` в пользу 1-клик `Aetherforge-Update.bat` и Google Drive зеркала).

---

## `v2.1.0` — «Боевой Резонанс и Оптимизация»
- **Боёвка и синергия:** *Combat Roll* (`Left Alt`), *Shield Expansion* (парирование), *Pufferfish's Skills & Attributes*, *MmmMmmMmmMmm* (манекен DPS), *YDM's Weapon Master* (`Y`).
- **Адаптивный кооп-баланс 30 боссов (`06_coop_combat_scaling.js`):** масштабирование HP/урона под размер отряда, телеграфируемая Фаза Ярости на 45% HP, награды очками талантов и «Второе дыхание» с *PlayerRevive*.
- **QoL и оптимизация:** *Ping Wheel* (`СКМ`), *Nature's / Explorer's Compass*, *Transmog*, *RightClickHarvest*, *Inventory Profiles Next*, *Visual Workbench*, *Easy Anvils*, *Noisium*, *FastSuite*, *Let Me Despawn*, *Get It Together, Drops!*, `336` квестов Heracles.

---

## `v2.0.0` — «Завет Разлома (Director's Cut)»
- Полноценная 6-актовая техномагическая RPG-кампания: `63` файла `VNDialog` (`10 400+` слов), `7` авторских портретов, «Кодекс Архитекторов» (*Patchouli*), `330` квестов *Heracles* в `16` главах, *PlayerRevive*, движок Save-Safe миграций и Облачная Эстафета Хоста (Google Drive + Playit.gg).

---

## `v1.0.0` — Первый релиз
- Базовый фундамент техномагической сборки на Minecraft `1.20.1` (`Forge 47.4.32`): *Create 6.0.8*, *Thermal*, *Mekanism*, *AE2*, *Iron's Spells 'n Spellbooks*, *Ars Nouveau*, *Botania*, *Twilight Forest*, *The Aether*, *The Undergarden*, *Alex's Caves*, *L_Ender's Cataclysm*.
