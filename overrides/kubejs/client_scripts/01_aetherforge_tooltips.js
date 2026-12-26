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
    Text.of('§dПутеводитель кампании Aetherforge v2.0 (14 глав, 260+ квестов).'),
    Text.of('§7ПКМ — открыть сюжетные Акты, гайды по модам и награды.')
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
    Text.of('§aПечать I (Акт I): §7открывает §eThermal Series §7и §bWaystones§7. При крафте не тратится!')
  ])
  event.add('kubejs:seal_solar', [
    Text.of('§6Печать II (Акт II): §7открывает §bMekanism §7и §dAE2§7. При крафте не тратится!')
  ])
  event.add('kubejs:seal_abyssal', [
    Text.of('§3Печать III (Акт III): §7открывает ядерный лейтгейм, §dЭфирий §7и Акт IV.')
  ])
  event.add('kubejs:seal_rift', [
    Text.of('§5Печать IV (Акт IV): §7открывает Акт V, 6 Сфер Синтеза и выбор концовки!')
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

  // Модифицированные ключевые блоки
  event.add('waystones:waystone', [Text.of('§bАкт II: §7требует Мана-шестерню и Точный механизм Create.')])
  event.add('thermal:machine_frame', [Text.of('§eАкт II: §7открывается Печатью I (Печать не тратится, даёт ×2!).')])
  event.add('mekanism:steel_casing', [Text.of('§bАкт III: §7открывается Печатью II (Печать не тратится, даёт ×2!).')])
  event.add('ae2:controller', [Text.of('§dАкт III: §7открывается Печатью II (Печать не тратится!).')])
  event.add('mekanism:mekasuit_helmet', [Text.of('§cАкт IV: §7требует Слитки Эфирия и Печать III (не тратится).')])

  // Постгейм-трофеи
  event.add('create:creative_motor', [Text.of('§dПостгейм (Акт VI): §7крафтится с помощью Сердца Эфирокузни или Короны Сингулярности.')])
  event.add('botania:creative_pool', [Text.of('§dПостгейм (Акт VI): §7крафтится с помощью Сердца Эфирокузни или Короны Сингулярности.')])
  event.add('mekanism:creative_energy_cube', [Text.of('§dПостгейм (Акт VI): §7крафтится с помощью Сердца Эфирокузни или Короны Сингулярности.')])
  event.add('appbot:creative_mana_cell', [Text.of('§dПостгейм (Акт VI): §7бесконечная мана прямо в вашей ME-сети!')])
  event.add('arseng:creative_source_cell', [Text.of('§dПостгейм (Акт VI): §7бесконечный Источник Ars Nouveau в ME-сети!')])
})
