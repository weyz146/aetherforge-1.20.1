// ============================================================================
// AETHERFORGE: RIFT LEGACY - Client Item Tooltips (RU)
// ============================================================================
// Подсказывает прямо в JEI и инвентаре, с каких боссов падают трофеи и
// какие Печати Актов открывают ключевые этапы прогрессии.

ItemEvents.tooltip(event => {
  // Книга квестов
  event.add('heracles:quest_book', [
    Text.of('§dПутеводитель по кампании Aetherforge: Rift Legacy.'),
    Text.of('§7ПКМ — открыть 5 сюжетных Актов, гайды и награды.')
  ])

  // Промежуточные техномагические материалы
  event.add('kubejs:mana_infused_gear', [
    Text.of('§bАкт I → II: §7базовый техномагический узел Архитекторов.'),
    Text.of('§7Собирается из латуни Create, Манастали Botania и самоцвета Ars Nouveau.')
  ])

  event.add('kubejs:aetherium_blend', [
    Text.of('§dАкт IV: §7сырая смесь высших сплавов и магических эссенций.'),
    Text.of('§7Переплавляется или обрабатывается в §dСлиток Эфирия§7.')
  ])

  event.add('kubejs:aetherium_ingot', [
    Text.of('§dЛегендарный техномагический металл Акта IV–V.'),
    Text.of('§7Используется в Четвёртой Печати, Мека-костюме и Сердце Эфирокузни.')
  ])

  // Сюжетные трофеи боссов
  event.add('kubejs:twilight_echo', [
    Text.of('§2Трофей Акта I: §7падает с §aСумеречного Лича §7(Twilight Forest),'),
    Text.of('§7а также с §aНочного Лича §7(BoMD) и §aМёртвого Короля §7(Iron\'s Spells).')
  ])

  event.add('kubejs:solar_essence', [
    Text.of('§eТрофей Акта II: §7падает с §eДуха Солнца §7(The Aether),'),
    Text.of('§7а также со §bСнежной Королевы §7и §cУр-Гаста §7(Twilight Forest).')
  ])

  event.add('kubejs:ignis_ember', [
    Text.of('§6Трофей Акта II: §7падает с §6Игниса §7и §6Незеритового Чудовища §7(Cataclysm),'),
    Text.of('§7а также с §cГидры §7(Twilight Forest) и §6Перчатки Незера §7(BoMD).')
  ])

  event.add('kubejs:abyssal_catalyst', [
    Text.of('§3Трофей Акта III: §7падает с §3Левиафана §7и §eДревнего Останка §7(Cataclysm),'),
    Text.of('§7а также с §2Забытого Стража §7(Undergarden) и §5Цветка Пустоты §7(BoMD).')
  ])

  event.add('kubejs:harbinger_core', [
    Text.of('§cТрофей Акта IV: §7падает с боевого конструкта §cThe Harbinger §7и §3Maledictus §7(Cataclysm).')
  ])

  event.add('kubejs:void_fragment', [
    Text.of('§5Трофей Акта IV: §7падает со §5Стража Края §7(Cataclysm),'),
    Text.of('§7а также с §5Обсидилита §7(BoMD) и §3Хранителя §7(Warden).')
  ])

  // Четыре Печати и Финал
  event.add('kubejs:seal_resonance', [
    Text.of('§aРубеж Акта I: §7открывает §eThermal Series§7 и §bWaystones§7.'),
    Text.of('§7Соберите хотя бы одну Печать, чтобы открыть Хронику Акта II.')
  ])

  event.add('kubejs:seal_solar', [
    Text.of('§6Рубеж Акта II: §7открывает §bMekanism §7и §dApplied Energistics 2§7.'),
    Text.of('§7Сплав механики Create/Thermal, магии и трофеев Небес и Незера.')
  ])

  event.add('kubejs:seal_abyssal', [
    Text.of('§3Рубеж Акта III: §7открывает эндгейм-реакторы, синтез §dЭфирия §7и Акт IV.'),
    Text.of('§7Требует Mekanism, AE2, Дух Гайи и Глубинный Катализатор.')
  ])

  event.add('kubejs:seal_rift', [
    Text.of('§5Рубеж Акта IV: §7последний ключ перед возрождением Эфирокузни.'),
    Text.of('§7Объединяет Антиматерию, Ядро Предвестника, Фрагмент Пустоты и Эфирий.')
  ])

  event.add('kubejs:aetherforge_heart', [
    Text.of('§d✦ ФИНАЛЬНЫЙ АРТЕФАКТ КАМПАНИИ (АКТ V) ✦'),
    Text.of('§7Запечатывает Великий Разлом и открывает творческие постгейм-трофеи!')
  ])

  // Подсказки к модифицированным ключевым блокам прогрессии
  event.add('waystones:waystone', [
    Text.of('§bАкт II (Техномагия): §7рецепт требует §bМана-шестерню §7и §eТочный механизм Create§7.')
  ])

  event.add('thermal:machine_frame', [
    Text.of('§eАкт II (Промежуточная индустрия): §7открывается через §aПечать I: Резонатор Маны§7.'),
    Text.of('§7Сама Печать возвращается обратно при крафте (не тратится)!')
  ])

  event.add('mekanism:steel_casing', [
    Text.of('§bАкт III (Тяжёлая индустрия): §7открывается через §6Печать II: Солнечное Ядро§7.'),
    Text.of('§7Печать возвращается обратно при крафте (не тратится)!')
  ])

  event.add('ae2:controller', [
    Text.of('§dАкт III (Цифровая ME-сеть): §7открывается через §6Печать II: Солнечное Ядро§7.'),
    Text.of('§7Печать возвращается обратно при крафте (не тратится)!')
  ])

  event.add('mekanism:mekasuit_helmet', [
    Text.of('§cАкт IV (Эндгейм-броня): §7требует §dСлитки Эфирия §7и §3Печать III§7 (не тратится).')
  ])

  event.add('create:creative_motor', [
    Text.of('§dПостгейм-трофей (Акт V): §7крафтится с помощью §dСердца Эфирокузни§7 (не тратится).')
  ])

  event.add('botania:creative_pool', [
    Text.of('§dПостгейм-трофей (Акт V): §7крафтится с помощью §dСердца Эфирокузни§7 (не тратится).')
  ])

  event.add('mekanism:creative_energy_cube', [
    Text.of('§dПостгейм-трофей (Акт V): §7крафтится с помощью §dСердца Эфирокузни§7 (не тратится).')
  ])
})
