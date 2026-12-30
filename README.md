<div align="center">

<img src="docs/assets/aetherforge_banner.png" alt="AETHERFORGE: RIFT LEGACY" width="100%" />

# ✦ AETHERFORGE: RIFT LEGACY ✦
### *Сюжетная техномагическая кооперативная RPG-кампания для Minecraft 1.20.1*

[![Release](https://img.shields.io/github/v/release/weyz146/aetherforge-1.20.1?label=Релиз&color=a78bfa&style=for-the-badge)](https://github.com/weyz146/aetherforge-1.20.1/releases/latest)
[![Minecraft](https://img.shields.io/badge/Minecraft-1.20.1-5b46a8?style=for-the-badge&logo=minecraft&logoColor=white)](https://github.com/weyz146/aetherforge-1.20.1/releases/latest)
[![Forge](https://img.shields.io/badge/Forge-47.4.32-e6c57f?style=for-the-badge)](https://files.minecraftforge.net/)
[![Mods](https://img.shields.io/badge/Модов-201%20клиент%20%2F%20161%20сервер-2b234a?style=for-the-badge)](./MODLIST.md)
[![Quests](https://img.shields.io/badge/Квестов-372%20в%2018%20главах-7c3aed?style=for-the-badge)](./DESIGN.md)
[![Skills](https://img.shields.io/badge/Талантов-140%20в%205%20Сферах-c084fc?style=for-the-badge)](#-5-сфер-развития-персонажа-клавиша-u--140-талантов)
[![RU](https://img.shields.io/badge/Локализация-100%25%20Русский-22c55e?style=for-the-badge)](#-единый-стиль-мистическая-аркана-и-локализация)

*«Когда Эфирная Кузница раскололась, мир распался на измерения. Шестерни машин остановились, древние руны уснули, а в глубинах Разлома проснулся тот, кто помнит первую искру...»*

[**⬇ Скачать v3.0.1**](https://github.com/weyz146/aetherforge-1.20.1/releases/latest) · [**📜 История версий**](./CHANGELOG.md) · [**📦 Все 201 мод**](./MODLIST.md) · [**☁ Облачная Эстафета**](./relay/README.md) · [**🧩 Мод-движок**](./mod-src/aetherforge-checker/)

</div>

---

## ⚡ Быстрый старт за 1 минуту (без тяжёлых архивов!)

Сборка обновляется и ставится в **1 клик** через автономный файл **`Aetherforge-Update.bat`** (`2.3 КБ`) — с проверкой каждого мода по SHA-1, зеркалом на Google Диске и автоматическим резервом Modrinth/GitHub. **Все обновления Save-Safe: ваш мир, квесты, Кодекс и метки карты сохраняются без вайпа.**

| Для кого | Что скачать | Как установить |
| :--- | :--- | :--- |
| **Обновиться / TLauncher / Legacy / любой лаунчер** *(рекомендуется)* | [**`Aetherforge-Update.bat`**](https://github.com/weyz146/aetherforge-1.20.1/releases/latest/download/Aetherforge-Update.bat) (`2.3 КБ`) | Положи в пустую папку и кликни дважды. В красивом меню выбери **`[2]` Только сборка** (для игры) или **`[1]` Relay + Сборка** (если хостишь). |
| **Prism Launcher** *(чистая установка)* | [**`Aetherforge-Rift-Legacy-1.20.1-v3.0.1.mrpack`**](https://github.com/weyz146/aetherforge-1.20.1/releases/latest/download/Aetherforge-Rift-Legacy-1.20.1-v3.0.1.mrpack) | Перетащи `.mrpack` в Prism Launcher — он сам поставит **Forge `47.4.32`**, скачает все **201 мод** и применит весь визуал, перевод и квесты. |
| **Лёгкий ручной патч** *(только конфиги / UI / сюжет)* | [**`Aetherforge-Rift-Legacy-1.20.1-v3.0.1-patch.zip`**](https://github.com/weyz146/aetherforge-1.20.1/releases/latest/download/Aetherforge-Rift-Legacy-1.20.1-v3.0.1-patch.zip) | Только `overrides/` (~20 МБ) поверх установленной сборки `v2.2.x` / `v2.3.x` / `v3.0.0`. |

<details>
<summary><b>🛠 Системные требования, Java 17 и настройка ОЗУ (нажми, чтобы раскрыть)</b></summary>

- **Minecraft:** `1.20.1` · **Загрузчик:** `Forge 47.4.32` · **Java:** **Java 17** (Eclipse Temurin / Adoptium / Microsoft 17)
- **Память (ОЗУ):**
  - ПК с **16–32 ГБ ОЗУ** → выделяйте **`6–8 ГБ`** (`6144–8192 МБ`)
  - ПК с **8 ГБ ОЗУ** → выделяйте **`4.5–5 ГБ`** (`4608–5120 МБ`) и используйте режим LAN-хоста
- **Ноутбуки с 2 видеокартами (Intel + NVIDIA/AMD):** в настройках графики Windows укажите *«Высокая производительность»* для `javaw.exe`, чтобы Minecraft не запускался на встройке.
- **Выделенный сервер:** `powershell -ExecutionPolicy Bypass -File .\download_mods.ps1 -Server` или `python3 download_mods.py --server` (скачает ровно **161 серверный мод** без client-only).

</details>

---

## 🗺 Путешествие через 8 Актов и Измерения

Сюжет выстроен **линейно по 8 Актам с магическими барьерами, Печатями Разлома и тайной Нулевой Итерации** — каждый Акт органично связывает технологии, магию, исследование измерений и боссов, а в спокойные паузы открываются **12 побочных хроник**, **«Кодекс Архитекторов»** (*Patchouli*, `24` главы) и личные беседы с героями через **Эфирофон**.

```mermaid
flowchart LR
    A0["✦ Пролог<br/>Эфирофон и Пробуждение"] --> A1["⚙ Акт I: Латунный Завет<br/>Overworld · Twilight Forest · Create · Ars"]
    A1 --> A2["☁ Акт II: Сломанные Крылья<br/>The Aether · Nether · Thermal · F&A"]
    A2 --> A3["🕳 Акт III: Архивы Подземелий<br/>Undergarden · Mekanism · AE2 · Botania"]
    A3 --> A4["🔥 Акт IV: Проект Семя<br/>The End · Otherside · Alex's Caves · Атом"]
    A4 --> A5["⚡ Акт V–VI: Раскол и Концовки<br/>6 Сфер Синтеза · Сердце / Корона · Постгейм"]
    A5 --> A7["🌌 Акт VII: Протокол Омега<br/>Fusion · SPS · 6 Пещер · Гефест IV · Пантеон"]
    A7 --> A8["👑 Акт VIII: Вечные Архитекторы<br/>Совет Семи · Второй Круг · Монолит Вечности"]

    style A0 fill:#1b172e,stroke:#a78bfa,color:#e2e8f4
    style A1 fill:#1b172e,stroke:#d4a76a,color:#e2e8f4
    style A2 fill:#1b172e,stroke:#5ed2c6,color:#e2e8f4
    style A3 fill:#1b172e,stroke:#93c5fd,color:#e2e8f4
    style A4 fill:#1b172e,stroke:#e0607e,color:#e2e8f4
    style A5 fill:#1b172e,stroke:#a78bfa,color:#e2e8f4
    style A7 fill:#28193d,stroke:#fb7185,color:#ffe4e6
    style A8 fill:#2b1f48,stroke:#e6c57f,color:#fef3c7
```

---

## 🎭 Действующие лица (78 сцен `VNDialog` · 12 800+ слов)

Живые ветвящиеся диалоги с моральными выборами, витриной ключевых предметов (`Display Items`), личными разговорами по Актам, **18 портретами с живыми эмоциями** (сбой *АСТРЫ-7*, ярость *Предвестника-0*, боевой настрой *Серафины*, смех *Валкана*, 3 эмоции *Кая*, всплеск *Эхо-6*, улыбка *Вейлана*) и анимациями `BOUNCE`:

<table>
  <tr>
    <td align="center" width="14%">
      <img src="overrides/kubejs/assets/dialog/textures/portraits/veylan.png" width="96" alt="Вейлан"/><br/>
      <b>Архивариус Вейлан</b><br/>
      <sub>Хранитель древней памяти и проводник сквозь первые Печати</sub>
    </td>
    <td align="center" width="14%">
      <img src="overrides/kubejs/assets/dialog/textures/portraits/astra.png" width="96" alt="ASTRA-7"/><br/>
      <b>ASTRA-7</b><br/>
      <sub>Эфирный ИИ орбитальной сети — холодный расчёт и скрытые сбои</sub>
    </td>
    <td align="center" width="14%">
      <img src="overrides/kubejs/assets/dialog/textures/portraits/seraphina.png" width="96" alt="Серафина"/><br/>
      <b>Серафина</b><br/>
      <sub>Мастер арканы и заклинаний, чувствующая шёпот Разлома</sub>
    </td>
    <td align="center" width="14%">
      <img src="overrides/kubejs/assets/dialog/textures/portraits/valkan.png" width="96" alt="Валкан"/><br/>
      <b>Кузнец Валкан</b><br/>
      <sub>Главный инженер шестерён, пара, сплавов и кинетических линий</sub>
    </td>
    <td align="center" width="14%">
      <img src="overrides/kubejs/assets/dialog/textures/portraits/kai.png" width="96" alt="Кай"/><br/>
      <b>Следопыт Кай</b><br/>
      <sub>Охотник на чудовищ и картограф забытых данжей</sub>
    </td>
    <td align="center" width="14%">
      <img src="overrides/kubejs/assets/dialog/textures/portraits/echo_six.png" width="96" alt="Эхо-6"/><br/>
      <b>Эхо-6</b><br/>
      <sub>Голос из глубины слоёв реальности, знающий цену выбора</sub>
    </td>
    <td align="center" width="14%">
      <img src="overrides/kubejs/assets/dialog/textures/portraits/harbinger.png" width="96" alt="Предвестник-0"/><br/>
      <b>Предвестник-0</b><br/>
      <sub>Тень за границей Разлома — испытание для всего отряда</sub>
    </td>
  </tr>
</table>

---

## 🌟 5 Сфер Развития персонажа (клавиша `U` · 140 талантов · Второй Круг)

Каждое занятие в мире развивает вашего героя через два круга мастерства — базовый и эндгейм **Второй Круг «Вознесение»** (`+9` мощных узлов в каждой вкладке для Актов VII–VIII) — с полным сбросом через **Свиток Перековки Талантов**:

| Сфера | Ветви и ключевые бонусы (I + II Круг «Вознесение») | Как качается |
| :--- | :--- | :--- |
| **⚔ Боевое Мастерство** | Урон ближнего боя, скорость атак, пробитие брони титанов, `+1` заряд переката, вампиризм и *✦ Титан Прорыва* | Сражения, **30 боссов** и Пантеон *Cataclysm* |
| **✨ Арканное Искусство** | Макс. мана, реген, сила заклинаний, скорость каста, откат, антимагия и *✦ Повелитель Антиматерии* | Зачарования, *Iron's / Ars / Botania / F&A* и боссы |
| **⚙ Инженерия и Ремесло** | **`+4.0` дальность рук**, скорость кирки/топора, **`+2` Удача руд**, экономия наковальни и *✦ Длань Архитектора* | Руды, плавка, *Create / Thermal / Mekanism / AE2* |
| **🧭 Путешественник** | Спринт, прыжок, скорость скакунов, защита от падения, скрытность, Удача данжей и *✦ Ветер Семи Миров* | Новые измерения (**`+1` очко!**), пещеры и рыбалка |
| **🍲 Очаг и Алхимия** | **`+10` сердец**, скорость еды/зелий, лечение, регенерация, питомцы, шипы и *✦ Амброзия Богов* | Кулинария *Farmer's / Nether's Delight* и пиршества |

---

## ⚔ Боевая система, кооператив и баланс боссов

- **Активная боёвка:** увороты-перекаты (**`Combat Roll`**, `Left Alt`) с i-frames + парирование любым щитом (**`Shield Expansion`** + *Spartan Shields*) + оружие за спиной (**`Weapon Master`**, `Y`) + манекен DPS (**`MmmMmmMmmMmm`**) + трансмогрификация (**`Transmog`**).
- **Адаптивные кооп-боссы (`06_coop_combat_scaling.js`):**
  - В соло ранний гейм остаётся комфортным и дружелюбным (никакого «душного ваншота на спавне»).
  - При штурме отрядом (2+ игрока рядом) каждый из **30 боссов** масштабирует HP (`+45%` за союзника), урон (`+8%`) и анти-станлок, а на **45% HP** великие боссы впадают в телеграфируемую **Фазу Ярости** (12 сек)!
  - **«Второе дыхание»** в связке с **`PlayerRevive`**: при спасении товарища на пороге гибели выдаёт 10 сек *Сопротивления II + Регенерации II + Скорости*.
- **Командный QoL:** 3D-метки отряда (**`Ping Wheel`**, `СКМ`), командная карта и приваты (**`Xaero`** + **`Open Parties and Claims`**), голосовой чат (**`Simple Voice Chat`**, `V`), личный лут для каждого игрока (**`Lootr`**) и компасы биомов/данжей.

---

## 🎨 Единый стиль «Мистическая Аркана» и локализация

- **Единый HD-шрифт `Philosopher` (вайб *Genshin Impact*):** рендерится через движок **Modern UI** с истинным FreeType-сглаживанием (`antiAliasing`), дробным кернингом, 4 настоящими начертаниями (*Regular, Bold, Italic, BoldItalic*), SDF-масштабированием и 100% совместимостью с *Oculus*, *Legendary Tooltips* и иконками *Simply Swords* — в меню, квестах, диалогах и книгах *Patchouli / Ars / Botania*.
- **119 орнаментальных GUI-текстур + нативная тема *Heracles*:** глубокий космический обсидиан, лунное серебро, мягкий аметист и звёздно-золотые угловые филиграни на **Vanilla** (включая слайдеры, замочки, язык, спецвозможности), **AE2** (36 экранов + тёмная палитра текста), **JEI**, **Heracles** (нативный `theme.json`), **Sophisticated Backpacks/Storage**, **Iron's Spells 'n Spellbooks**, **Farmer's Delight**, **Tom's Simple Storage**, **Transmog**, **Waystones**, **TrashSlot**, **Inventory Profiles Next**, **HUD (`icons.png` + `bars.png`)**, кастомной теме **Jade** и рамках **Legendary Tooltips**.
- **20 анимированных `.mcmeta`-артефактов** с плавным 8-кадровым арканным свечением (включая все 8 эндгейм-реликвий Актов VII–VIII!).
- **Полная русская локализация (`48` модов, `5 000+` переведённых строк):** каждый мод от *Heracles* и *VNDialog* до *Mowzie's Mobs*, *Simply Swords* (`2 380` ключей), *Xaero's World Map* и *Open Parties & Claims* говорит на чистом литературном русском.

---

## 🧩 Встроенный мод `Aetherforge Core & Cinematics v1.1.1` и ☁ Облачная Эстафета

- **Авторский Forge-мод [`aetherforge_checker` v1.1.1](./mod-src/aetherforge-checker/):**
  - **Кинематография и анимации:** анимированные баннеры всех 8 Актов и 6 измерений с леттербоксом поверх всего HUD (в духе *Hollow Knight / Dark Souls*), алая виньетка + дрожание камеры на Фазе Ярости боссов (45% HP) и барьерах Разлома, живая звёздная пыльца в Главном меню и команда предпросмотра **`/afdemo`**.
  - Проверяет GitHub Releases API в фоне (0 мс лагов) и показывает статус прямо в Главном меню (`✓ v3.0.1` или пульсирующий баннер обновления).
  - Команда **`/afversion`** или клик по кнопке открывает **Центр Версии** со списком изменений и кнопкой **«Обновить и выйти»** (автозапуск `Aetherforge-Update.bat`).
  - Двусторонне сверяет версии клиента и сервера при подключении.
- **Облачная Эстафета Хоста ([`relay/`](./relay/README.md)):**
  - Любой участник компании может хостить общий мир на своём ПК в 1 клик (`Aetherforge-Host.bat`) с **одним постоянным адресом**, встроенным голосовым чатом и автоматической передачей инвентарей (`NbtSwap`).
  - **Защита мира от даунгрейда (`world_meta.json`):** не даст случайно открыть свежий облачный мир на устаревшей сборке.

<details>
<summary><b>🎮 Ключевые клавиши управления в сборке (настроены без конфликтов)</b></summary>

| Клавиша | Действие |
| :---: | :--- |
| **`Left Alt`** | Перекат / уворот (*Combat Roll*) |
| **`U`** | 5 Сфер Развития персонажа (*Pufferfish's Skills*) |
| **`Средняя кнопка мыши (СКМ)`** | 3D-пинг отряда (*Ping Wheel*) |
| **`Y`** | Настройка оружия за спиной (*Weapon Master*) |
| **`V`** | Настройки голосового чата (*Simple Voice Chat*) |
| **`M` / `B`** | Карта мира (*Xaero's World Map*) / Рюкзак (*Sophisticated Backpacks*) |
| **`/afversion` / `/afdemo`** | Открыть Центр Версии · Предпросмотр кинематографических баннеров (`act` / `boss` / `dim`) |

</details>

---

<div align="center">
<sub>Сделано с душой для кооперативного приключения · <b>AETHERFORGE: RIFT LEGACY</b> · Minecraft 1.20.1 Forge</sub>
</div>
