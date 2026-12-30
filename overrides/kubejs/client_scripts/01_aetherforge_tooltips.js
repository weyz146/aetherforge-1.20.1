// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - Client Item Tooltips (RU)
// ============================================================================

ItemEvents.tooltip(event => {
  event.add('kubejs:aetherphone', [
    Text.of('§bКоммуникатор Архитекторов (VNDialog).'),
    Text.of('§eПКМ §7— принять входящую сюжетную передачу или связаться с персонажами измерений!'),
    Text.of('§7Встречайте новых героев в §2Twilight Forest§7, §eThe Aether§7, §cНезере§7, §3Undergarden §7и §5Otherside§7.')
  ])

  event.add('heracles:quest_book', [
    Text.of('§dПутеводитель кампании Aetherforge v2.0 (16 глав, 330 квестов).'),
    Text.of('§7ПКМ — открыть сюжетные Акты, Побочные Хроники, гайды и Зал Трофеев 100%.')
  ])

  // Техномагические узлы
  event.add('kubejs:mana_infused_gear', [
    Text.of('§bАкт I–II: §7базовый техномагический узел (Create + Botania + Ars).')
  ])

  event.add('kubejs:chrono_core', [
    Text.of('§eАкт II–V: §7сложный техномагический контроллер.'),
    Text.of('§7Выгоднее всего автоматизировать на сборочной линии §6Create Sequenced Assembly§7!')
  ])

  event.add('kubejs:aetherium_blend', [
    Text.of('§dАкт IV: §7переплавляется в §dСлиток Эфирия§7 (в перегретом миксере Create выход ×3).')
  ])

  event.add('kubejs:aetherium_ingot', [
    Text.of('§dЛегендарный техномагический металл Актов IV–VI.')
  ])

  event.add('kubejs:quantum_matrix', [
    Text.of('§bАкт IV–VI: §7вершина электроники (Сингулярность AE2 + Полоний + Совершенная схема).')
  ])

  // Улики и трофеи боссов
  event.add('kubejs:expedition_crest', [
    Text.of('§aТрофей Первопроходца (Акт I–II): §7Рыцарь-Автомат, Умвути, Морозный Зев (Mowzie\'s) или Капитан Корнелия (Aquamirae).'),
    Text.of('§7Открывает Катализатор Подсада (не тратится!) и входит в Сферу Древних Миров.')
  ])

  event.add('kubejs:twilight_echo', [
    Text.of('§2Трофей Акта I: §7Сумеречный Лич (Twilight Forest), Ночной Лич (BoMD) или Мёртвый Король (Iron\'s).')
  ])

  event.add('kubejs:solar_essence', [
    Text.of('§eТрофей Акта II: §7Дух Солнца / Валькирия (The Aether), Снежная Королева / Ур-Гаст (Twilight Forest).')
  ])

  event.add('kubejs:ignis_ember', [
    Text.of('§6Трофей Акта II: §7Игнис / Чудовище (Cataclysm), Гидра (Twilight Forest), Перчатка Незера (BoMD).')
  ])

  event.add('kubejs:archivist_seal_proof', [
    Text.of('§eСюжетная улика (Твист #1): §7соединяет эхо Сумерек, свет Небес и жар Незера.'),
    Text.of('§7При крафте трофеи боссов возвращаются обратно — не тратятся!')
  ])

  event.add('kubejs:abyssal_catalyst', [
    Text.of('§3Трофей Акта III: §7Левиафан / Останок (Cataclysm), Забытый Страж (Undergarden), Цветок Пустоты (BoMD).')
  ])

  event.add('kubejs:seed_datapad', [
    Text.of('§cСюжетная улика (Твист #2): §7зашифрованный архив «Проект Семя».'),
    Text.of('§7Соберите и откройте Эфирофон, чтобы узнать тайну Итераций!')
  ])

  event.add('kubejs:harbinger_core', [
    Text.of('§cТрофей Акта IV: §7падает с боевого титана §cThe Harbinger §7и §3Maledictus §7(Cataclysm).')
  ])

  event.add('kubejs:void_fragment', [
    Text.of('§5Трофей Акта IV: §7Страж Края (Cataclysm), Обсидилит (BoMD) и Хранитель (Warden).')
  ])

  // Печати Актов
  event.add('kubejs:seal_resonance', [
    Text.of('§aПечать I (Акт I → II): §7открывает §eThermal§7, §eThe Aether§7, §bТеррасталь§7, §dArs Тир 2§7 и §6Гефеста§7! Не тратится!')
  ])
  event.add('kubejs:seal_solar', [
    Text.of('§6Печать II (Акт II → III): §7открывает §bMekanism§7, §dAE2§7, §3Подсад§7, §aГайю§7, §dArs Тир 3§7 и §eПерековку Apotheosis§7! Не тратится!')
  ])
  event.add('kubejs:seal_abyssal', [
    Text.of('§3Печать III (Акт III → IV): §7открывает §5Otherside§7, §aЯдерный реактор§7, §dSPS Антиматерию§7 и §bMekaSuit§7! Не тратится!')
  ])
  event.add('kubejs:seal_rift', [
    Text.of('§5Печать IV (Акт IV → V): §7открывает 6 Сфер Синтеза и финальный выбор концовки!')
  ])

  // 6 Сфер Синтеза (Акт V)
  event.add('kubejs:sphere_kinetics', [Text.of('§6Сфера Синтеза (1/6): §7вершина ветки Create + аддоны.')])
  event.add('kubejs:sphere_thermodynamics', [Text.of('§cСфера Синтеза (2/6): §7вершина ветки Thermal Series.')])
  event.add('kubejs:sphere_atom', [Text.of('§aСфера Синтеза (3/6): §7вершина ядерной энергетики Mekanism.')])
  event.add('kubejs:sphere_data', [Text.of('§bСфера Синтеза (4/6): §7вершина AE2 и всех 3 магических мостов.')])
  event.add('kubejs:sphere_arcana', [Text.of('§dСфера Синтеза (5/6): §7вершина Ars Nouveau и Iron\'s Spells.')])
  event.add('kubejs:sphere_ancients', [Text.of('§eСфера Синтеза (6/6): §7вершина Botania, Гефеста и всех 4 измерений.')])

  // Концовки
  event.add('kubejs:aetherforge_heart', [
    Text.of('§d✦ КОНЦОВКА А: ЗАВЕТ ГАРМОНИИ ✦'),
    Text.of('§7Путь Вейлана, Серафины, Валкана и Кая. Открывает все 5 творческих постгейм-трофеев!')
  ])
  event.add('kubejs:singularity_crown', [
    Text.of('§b✦ КОНЦОВКА Б: ПРОТОКОЛ СИНГУЛЯРНОСТИ ✦'),
    Text.of('§7Путь АСТРЫ-7. Открывает все 5 творческих постгейм-трофеев!')
  ])

  // Модифицированные ключевые блоки (баланс переходов между Актами)
  event.add('waystones:waystone', [Text.of('§bАкт I–II: §7требует Мана-шестерню и Точный механизм Create.')])
  event.add('thermal:machine_frame', [Text.of('§eАкт II: §7открывается Печатью I (не тратится, даёт ×2!).')])
  event.add('botania:terra_plate', [Text.of('§eАкт II (Магия): §7открывается Печатью I (не тратится!).')])
  event.add('ars_nouveau:apprentice_spell_book', [Text.of('§eАкт II (Магия Тир 2): §7открывается Печатью I (не тратится, все заклинания сохраняются!).')])
  event.add('forbidden_arcanus:hephaestus_forge', [Text.of('§eАкт II (Магия): §7открывается Печатью I (не тратится!).')])
  event.add('immersive_aircraft:engine', [Text.of('§eАкт II: §7техномагический двигатель Create + Thermal для дирижаблей и бипланов.')])
  event.add('mekanism:metallurgic_infuser', [Text.of('§bАкт III: §7открывается Печатью II (не тратится!) и Машинной рамкой Thermal.')])
  event.add('mekanism:steel_casing', [Text.of('§bАкт III: §7открывается Печатью II (не тратится, даёт ×2!).')])
  event.add('mekanismgenerators:wind_generator', [Text.of('§bАкт III: §7сбалансирован под пропеллер Create + катушку Thermal + сплавы Mekanism.')])
  event.add('ae2:inscriber', [Text.of('§dАкт III: §7открывается Печатью II (не тратится!) + Пресс Create + Рамка Thermal.')])
  event.add('ae2:energy_acceptor', [Text.of('§dАкт III: §7мост питания Thermal RF + Мана-шестерня в сеть AE2.')])
  event.add('ae2:controller', [Text.of('§dАкт III: §7открывается Печатью II (не тратится!).')])
  event.add('undergarden:catalyst', [Text.of('§3Акт III: §7открывается Печатью II и Знаком Первопроходца (оба НЕ тратятся!).')])
  event.add('ars_nouveau:archmage_spell_book', [Text.of('§dАкт III (Магия Тир 3): §7открывается Печатью II (не тратится, все заклинания сохраняются!).')])
  event.add('botania:gaia_pylon', [Text.of('§aАкт III (Магия): §7открывается Печатью II (не тратится!).')])
  event.add('apotheosis:reforging_table', [Text.of('§eАкт III (Перековка): §7открывается Печатью II (не тратится!).')])
  event.add('mekanismgenerators:fission_reactor_casing', [Text.of('§aАкт IV (Ядерная эра): §7открывается Печатью III (не тратится, даёт ×4!).')])
  event.add('mekanism:sps_casing', [Text.of('§dАкт IV (Антиматерия): §7открывается Печатью III (не тратится, даёт ×4!).')])
  event.add('mekanism:mekasuit_helmet', [Text.of('§cАкт IV: §7требует Слитки Эфирия и Печать III (не тратится).')])

  // Постгейм-трофеи
  event.add('create:creative_motor', [Text.of('§dПостгейм (Акт VI): §7крафтится с помощью Сердца Эфирокузни или Короны Сингулярности.')])
  event.add('botania:creative_pool', [Text.of('§dПостгейм (Акт VI): §7крафтится с помощью Сердца Эфирокузни или Короны Сингулярности.')])
  event.add('mekanism:creative_energy_cube', [Text.of('§dПостгейм (Акт VI): §7крафтится с помощью Сердца Эфирокузни или Короны Сингулярности.')])
  event.add('appbot:creative_mana_cell', [Text.of('§dПостгейм (Акт VI): §7бесконечная мана прямо в вашей ME-сети!')])
  event.add('arseng:creative_source_cell', [Text.of('§dПостгейм (Акт VI): §7бесконечный Источник Ars Nouveau в ME-сети!')])

  event.add('kubejs:eternal_architect_badge', [
    Text.of('§6★ ОРДЕН ВЕЧНОГО АРХИТЕКТОРА (100% ПРОХОЖДЕНИЕ) ★'),
    Text.of('§eВысшая награда Зала Трофеев: §7все 30 боссов, 6 Сфер и 5 Творческих Артефактов!'),
    Text.of('§b«Вы переписали Завет Разлома навсегда.»')
  ])

  // v2.1–v3.2 5 Сфер Развития и Удобство
  event.add('kubejs:talent_reset_scroll', [
    Text.of('§dПКМ: §fсбрасывает все §d5 Сфер Развития (U) §fи полностью возвращает очки!'),
    Text.of('§7Позволяет свободно пересобрать билд под любого босса или Второй Круг.')
  ])
  event.add('explorerscompass:explorerscompass', [
    Text.of('§eАкт II (Навигация): §7открывается Печатью I (не тратится!) поверх Компаса Природы.'),
    Text.of('§7Показывает путь к данжам, башням и аренам боссов во всех измерениях.')
  ])
  event.add('naturescompass:naturescompass', [
    Text.of('§aАкт I (Навигация): §7поиск любого биома Terralith, Twilight Forest и других миров.')
  ])
  event.add('dummmmmmy:target_dummy', [
    Text.of('§6Тренировочный манекен: §7показывает точный DPS мечей, критов, перекатов и заклинаний.')
  ])
  event.add('transmog:transmogrification_table', [
    Text.of('§dТрансмогрификация: §7переносит внешний вид любой стильной брони/оружия без потери статов!')
  ])

  // v3.0.0 — Акт VII («Протокол Омега») и Акт VIII («Вечные Архитекторы»)
  event.add('kubejs:omega_shard', [
    Text.of('§cАкт VII (Протокол Омега): §7синтезируется после Акта VI из Антиматерии, Сингулярности AE2, Эфирия и Сердца/Короны (не тратятся!).'),
    Text.of('§7Открывает путь к архивам §5Итерации #0 §7и Второму Кругу 5 Сфер.')
  ])
  event.add('kubejs:primordial_prism', [
    Text.of('§3Акт VII (Alex\'s Caves): §7объединяет силу всех 6 глубинных биомов планеты в единую призму.')
  ])
  event.add('kubejs:hephaestus_emblem', [
    Text.of('§6Акт VII (Вершина Магии): §7союз Кузницы Гефеста IV, Стража Гайи II, Древней Магии и Архимагии.')
  ])
  event.add('kubejs:cataclysm_sigil', [
    Text.of('§4Акт VII (Пантеон Катаклизма): §7трофей победы над великими титанами Cataclysm.')
  ])
  event.add('kubejs:omega_codex_key', [
    Text.of('§5✦ КЛЮЧ ИТЕРАЦИИ #0 ✦'),
    Text.of('§7Раскрывает истинную историю Первого Архитектора и открывает §eАкт VIII: Вечные Архитекторы§7! Не тратится.')
  ])
  event.add('kubejs:architect_worldseed', [
    Text.of('§a✦ ЭПИЛОГ I: ЗАВЕТ ЖИЗНИ ✦'),
    Text.of('§7Вплетает магию и природу в живой самоисцеляющийся мир. Не тратится при ковке Монолита.')
  ])
  event.add('kubejs:astral_astrolabe', [
    Text.of('§b✦ ЭПИЛОГ II: ЗАВЕТ СТРАННИКОВ ✦'),
    Text.of('§7Навсегда стабилизирует врата между всеми измерениями и квантовыми сетями. Не тратится при ковке Монолита.')
  ])
  event.add('kubejs:eternal_monolith', [
    Text.of('§e★ ВЫСШИЙ ФИНАЛ: МОНОЛИТ ВЕЧНЫХ АРХИТЕКТОРОВ ★'),
    Text.of('§7Абсолютная вершина Актов I–VIII, Протокола Омега и Второго Круга 5 Сфер.'),
    Text.of('§d«Итерация #7 вошла в вечность.»')
  ])

  // v3.3.0 — Командный Зал Трофеев («Музей Прогресса»: 8 3D-Монументов Актов I–VIII!)
  let monDesc = [
    { id: 'kubejs:monument_act1', act: 'Акт I · Латунный Завет',     buff: 'Спешка I (5 мин)' },
    { id: 'kubejs:monument_act2', act: 'Акт II · Сломанные Крылья',  buff: 'Скорость I (5 мин)' },
    { id: 'kubejs:monument_act3', act: 'Акт III · Архивы Подземелий', buff: 'Ночное зрение (5 мин)' },
    { id: 'kubejs:monument_act4', act: 'Акт IV · Проект Семя',       buff: 'Огнестойкость (5 мин)' },
    { id: 'kubejs:monument_act5', act: 'Акт V · Раскол Архитекторов', buff: 'Регенерация I (2 мин)' },
    { id: 'kubejs:monument_act6', act: 'Акт VI · Завет Разлома',     buff: 'Поглощение II (4 мин)' },
    { id: 'kubejs:monument_act7', act: 'Акт VII · Протокол Омега',   buff: 'Сила I (4 мин)' },
    { id: 'kubejs:monument_act8', act: 'Акт VIII · Вечные Архитекторы', buff: 'Спешка II + Скорость II + Герой Деревни (5 мин)' }
  ]
  for (let i = 0; i < monDesc.length; i++) {
    let m = monDesc[i]
    event.add(m.id, [
      Text.of(`§6🏛 Музей Прогресса Базы §8(${m.act})`),
      Text.of('§7Поставьте в общем Зале Трофеев — светится, не разрушается взрывами!'),
      Text.of(`§dПКМ по монументу: §fтабличка летописи + бафф §e${m.buff}`)
    ])
  }
})
