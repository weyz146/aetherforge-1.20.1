// ============================================================================
// AETHERFORGE: RIFT LEGACY - Technomagic Recipes & 5-Act Progression Balance
// ============================================================================
// Связывает индустрию (Create -> Thermal -> Mekanism + AE2) с магией
// (Ars Nouveau, Iron's Spells, Botania, Forbidden & Arcanus) и боссами
// (Twilight Forest, Aether, Undergarden, Deeper & Darker, Cataclysm, BoMD).
//
// Принцип баланса: Печати Актов работают как многоразовые каталитические ключи
// (.keepIngredient), чтобы команде не приходилось гриндить одного босса 30 раз!

ServerEvents.recipes(event => {
  // ==========================================================================
  // 1. ПРОМЕЖУТОЧНЫЕ ТЕХНОМАГИЧЕСКИЕ МАТЕРИАЛЫ И КРОСС-МОД АВТОМАТИЗАЦИЯ
  // ==========================================================================

  // Мана-шестерня Архитекторов (ручная сборка в Акте I)
  event.shaped('2x kubejs:mana_infused_gear', [
    'BMB',
    'SCS',
    'BMB'
  ], {
    B: 'create:brass_ingot',
    M: 'botania:manasteel_ingot',
    S: 'ars_nouveau:source_gem',
    C: 'create:cogwheel'
  }).id('aetherforge:mana_infused_gear_hand')

  // Автоматизированный синтез Мана-шестерни в миксере Create (выгоднее по ресурсам!)
  event.recipes.create.mixing('2x kubejs:mana_infused_gear', [
    'create:cogwheel',
    'create:brass_ingot',
    'botania:manasteel_ingot',
    'ars_nouveau:source_gem'
  ]).heated().id('aetherforge:mana_infused_gear_mixing')

  // Кросс-мод синтез Арканной Эссенции (Iron's Spells) для магов и заводов
  event.shapeless('4x irons_spellbooks:arcane_essence', [
    'ars_nouveau:source_gem',
    'botania:mana_powder',
    'forbidden_arcanus:arcane_crystal_dust',
    'minecraft:lapis_lazuli'
  ]).id('aetherforge:arcane_essence_synthesis')

  // Заводское производство обычных и эпических чернил Iron's Spells через Create
  event.recipes.create.mixing('2x irons_spellbooks:common_ink', [
    'minecraft:glass_bottle',
    'minecraft:ink_sac',
    'ars_nouveau:source_gem'
  ]).id('aetherforge:common_ink_mixing')

  event.recipes.create.mixing('irons_spellbooks:epic_ink', [
    'irons_spellbooks:common_ink',
    '2x irons_spellbooks:arcane_essence',
    'thermal:electrum_ingot'
  ]).heated().id('aetherforge:epic_ink_mixing')

  // Заводской синтез кристаллов Флюикса (AE2) через Create + воду
  event.recipes.create.mixing('2x ae2:fluix_crystal', [
    'ae2:certus_quartz_crystal',
    'minecraft:redstone',
    'minecraft:quartz',
    Fluid.of('minecraft:water', 250)
  ]).id('aetherforge:fluix_crystal_mixing')

  // Эфирная амальгама -> Слиток Эфирия (легендарный металл Акта IV-V)
  event.shaped('2x kubejs:aetherium_blend', [
    'EAT',
    'SFD',
    'TAE'
  ], {
    E: 'thermal:enderium_ingot',
    A: 'mekanism:alloy_atomic',
    T: 'botania:terrasteel_ingot',
    S: 'ars_nouveau:source_gem_block',
    F: 'forbidden_arcanus:deorum_ingot',
    D: 'irons_spellbooks:arcane_essence'
  }).id('aetherforge:aetherium_blend_hand')

  event.recipes.create.mixing('3x kubejs:aetherium_blend', [
    'thermal:enderium_ingot',
    'mekanism:alloy_atomic',
    'botania:terrasteel_ingot',
    'ars_nouveau:source_gem_block',
    'forbidden_arcanus:deorum_ingot',
    '2x irons_spellbooks:arcane_essence'
  ]).superheated().id('aetherforge:aetherium_blend_mixing')

  event.blasting('kubejs:aetherium_ingot', 'kubejs:aetherium_blend', 2.0, 200)
    .id('aetherforge:aetherium_ingot_blasting')
  event.smelting('kubejs:aetherium_ingot', 'kubejs:aetherium_blend', 2.0, 400)
    .id('aetherforge:aetherium_ingot_smelting')

  // ==========================================================================
  // 2. ПЯТЬ РУБЕЖЕЙ КАМПАНИИ (ПЕЧАТИ АКТОВ I-IV И СЕРДЦЕ ЭФИРОКУЗНИ)
  // ==========================================================================

  // ПЕЧАТЬ I: Резонатор Маны (Завершение Акта I)
  // Объединяет Create (латунь + мана-шестерни), Ars Nouveau, Botania, Iron's Spells и Сумеречное Эхо
  event.shaped('kubejs:seal_resonance', [
    'CGC',
    'SER',
    'CAC'
  ], {
    C: 'create:brass_casing',
    G: 'kubejs:mana_infused_gear',
    S: 'ars_nouveau:source_gem_block',
    E: 'kubejs:twilight_echo',
    R: 'botania:rune_mana',
    A: 'irons_spellbooks:arcane_essence'
  }).id('aetherforge:seal_resonance')

  // ПЕЧАТЬ II: Солнечное Ядро (Завершение Акта II)
  // Объединяет Create, Thermal (Lumium/Signalum), Botania (Terrasteel), Forbidden & Arcanus, Aether и Игниса
  event.shaped('kubejs:seal_solar', [
    'LPL',
    'SKF',
    'TDI'
  ], {
    L: 'thermal:lumium_ingot',
    P: 'create:precision_mechanism',
    S: 'kubejs:solar_essence',
    K: 'kubejs:seal_resonance',
    F: 'thermal:signalum_ingot',
    T: 'botania:terrasteel_ingot',
    D: 'forbidden_arcanus:deorum_ingot',
    I: 'kubejs:ignis_ember'
  }).keepIngredient('kubejs:seal_resonance').id('aetherforge:seal_solar')

  // ПЕЧАТЬ III: Протокол Предвестника (Завершение Акта III)
  // Объединяет Mekanism, AE2, Thermal (Enderium), Botania (Дух Гайи), Undergarden и Глубинный Катализатор
  event.shaped('kubejs:seal_abyssal', [
    'EAE',
    'CKP',
    'GFU'
  ], {
    E: 'thermal:enderium_ingot',
    A: 'mekanism:alloy_atomic',
    C: 'mekanism:ultimate_control_circuit',
    K: 'kubejs:seal_solar',
    P: 'ae2:engineering_processor',
    G: 'botania:life_essence',
    F: 'kubejs:abyssal_catalyst',
    U: 'undergarden:forgotten_ingot'
  }).keepIngredient('kubejs:seal_solar').id('aetherforge:seal_abyssal')

  // ПЕЧАТЬ IV: Матрица Разлома (Завершение Акта IV)
  // Объединяет Антиматерию Mekanism, Сингулярность AE2, Эфирий, Deeper & Darker, Harbinger и Ender Guardian
  event.shaped('kubejs:seal_rift', [
    'QSQ',
    'HKV',
    'IDI'
  ], {
    Q: 'mekanism:pellet_antimatter',
    S: 'ae2:singularity',
    H: 'kubejs:harbinger_core',
    K: 'kubejs:seal_abyssal',
    V: 'kubejs:void_fragment',
    I: 'kubejs:aetherium_ingot',
    D: 'deeperdarker:heart_of_the_deep'
  }).keepIngredient('kubejs:seal_abyssal').id('aetherforge:seal_rift')

  // ФИНАЛ (АКТ V): ✦ Сердце Эфирокузни ✦
  // Объединяет ВСЕ 4 Печати, Слитки Эфирия и Слиток Духа Гайи!
  event.shaped('kubejs:aetherforge_heart', [
    'I1I',
    '2G3',
    'I4I'
  ], {
    I: 'kubejs:aetherium_ingot',
    1: 'kubejs:seal_resonance',
    2: 'kubejs:seal_solar',
    3: 'kubejs:seal_abyssal',
    4: 'kubejs:seal_rift',
    G: 'botania:gaia_ingot'
  }).id('aetherforge:aetherforge_heart')

  // ==========================================================================
  // 3. МЯГКИЙ ГЕЙТИНГ КЛЮЧЕВЫХ ТЕХНОЛОГИЧЕСКИХ ПЕРЕХОДОВ
  //    (Печати не тратятся благодаря .keepIngredient — ноль лишнего гринда!)
  // ==========================================================================

  // Waystones (Акт II): требует Мана-шестерню и Точный механизм Create
  event.remove({ output: 'waystones:waystone' })
  event.shaped('waystones:waystone', [
    ' G ',
    'PWP',
    'OOO'
  ], {
    G: 'kubejs:mana_infused_gear',
    P: 'create:precision_mechanism',
    W: 'waystones:warp_stone',
    O: 'minecraft:obsidian'
  }).id('aetherforge:gated_waystone')

  // Thermal Machine Frame (Акт II): открывается Печатью I (даёт сразу 2 рамки!)
  event.remove({ output: 'thermal:machine_frame' })
  event.shaped('2x thermal:machine_frame', [
    'IGI',
    'M1M',
    'ITI'
  ], {
    I: 'minecraft:iron_ingot',
    G: '#forge:glass',
    M: 'kubejs:mana_infused_gear',
    1: 'kubejs:seal_resonance',
    T: 'thermal:invar_ingot'
  }).keepIngredient('kubejs:seal_resonance').id('aetherforge:gated_thermal_frame')

  // Mekanism Steel Casing (Акт III): открывается Печатью II (даёт сразу 2 корпуса!)
  event.remove({ output: 'mekanism:steel_casing' })
  event.shaped('2x mekanism:steel_casing', [
    'SGS',
    'F2F',
    'SOS'
  ], {
    S: '#forge:ingots/steel',
    G: '#forge:glass',
    F: 'thermal:machine_frame',
    2: 'kubejs:seal_solar',
    O: '#forge:ingots/osmium'
  }).keepIngredient('kubejs:seal_solar').id('aetherforge:gated_mek_steel_casing')

  // AE2 ME Controller (Акт III): открывается Печатью II
  event.remove({ output: 'ae2:controller' })
  event.shaped('ae2:controller', [
    'BFB',
    'P2P',
    'BSB'
  ], {
    B: 'ae2:smooth_sky_stone_block',
    F: 'ae2:fluix_crystal',
    P: 'ae2:engineering_processor',
    2: 'kubejs:seal_solar',
    S: 'thermal:signalum_ingot'
  }).keepIngredient('kubejs:seal_solar').id('aetherforge:gated_ae2_controller')

  // MekaSuit Helmet (Акт IV): чтобы броня бога не ломала боссов раньше времени
  event.remove({ output: 'mekanism:mekasuit_helmet' })
  event.shaped('mekanism:mekasuit_helmet', [
    'HCH',
    'I3I',
    'PAP'
  ], {
    H: 'mekanism:hdpe_sheet',
    C: 'mekanism:ultimate_control_circuit',
    I: 'kubejs:aetherium_ingot',
    3: 'kubejs:seal_abyssal',
    P: 'mekanism:pellet_polonium',
    A: 'minecraft:netherite_helmet'
  }).keepIngredient('kubejs:seal_abyssal').id('aetherforge:gated_mekasuit_helmet')

  // ==========================================================================
  // 4. ПОСТГЕЙМ-ТРОФЕИ (АКТ V — открываются Сердцем Эфирокузни!)
  // ==========================================================================

  // Творческий двигатель Create
  event.shaped('create:creative_motor', [
    'IPI',
    'EHE',
    'IPI'
  ], {
    I: 'kubejs:aetherium_ingot',
    P: 'create:precision_mechanism',
    E: 'create:steam_engine',
    H: 'kubejs:aetherforge_heart'
  }).keepIngredient('kubejs:aetherforge_heart').id('aetherforge:postgame_creative_motor')

  // Вечный Бассейн Маны Botania
  event.shaped('botania:creative_pool', [
    'IGI',
    'MHM',
    'IGI'
  ], {
    I: 'kubejs:aetherium_ingot',
    G: 'botania:gaia_ingot',
    M: 'botania:mana_pool',
    H: 'kubejs:aetherforge_heart'
  }).keepIngredient('kubejs:aetherforge_heart').id('aetherforge:postgame_creative_pool')

  // Творческий энергокуб Mekanism (пустой/заряжаемый трофей)
  event.shaped('mekanism:creative_energy_cube', [
    'QAQ',
    'UHU',
    'III'
  ], {
    Q: 'mekanism:pellet_antimatter',
    A: 'mekanism:alloy_atomic',
    U: 'mekanism:ultimate_control_circuit',
    H: 'kubejs:aetherforge_heart',
    I: 'kubejs:aetherium_ingot'
  }).keepIngredient('kubejs:aetherforge_heart').id('aetherforge:postgame_creative_cube')
})
