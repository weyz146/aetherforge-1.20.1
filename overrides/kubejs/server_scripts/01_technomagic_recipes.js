// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - 200-300h Technomagic Progression Recipes
// ============================================================================
// 6-актовая кампания: Create 6.0.8 -> Thermal Series -> Mekanism + AE2
// в тесной связке с Ars Nouveau, Iron's Spells, Botania, Forbidden & Arcanus
// и 6 измерениями (Twilight Forest, Aether, Nether, Undergarden, Alex's Caves, Otherside).

ServerEvents.recipes(event => {
  // ==========================================================================
  // 0. ЗАПАСНОЙ ЭФИРОФОН (если игрок потерял стартовый коммуникатор)
  // ==========================================================================
  event.shaped('kubejs:aetherphone', [
    ' A ',
    'CRC',
    ' G '
  ], {
    A: 'minecraft:amethyst_shard',
    C: 'minecraft:copper_ingot',
    R: 'minecraft:redstone',
    G: 'minecraft:gold_nugget'
  }).id('aetherforge:craft_aetherphone')

  // ==========================================================================
  // 1. ПРОМЕЖУТОЧНЫЕ ТЕХНОМАГИЧЕСКИЕ УЗЛЫ И КРОСС-МОД АВТОМАТИЗАЦИЯ
  // ==========================================================================

  // Мана-шестерня (Акт I)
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

  event.recipes.create.mixing('2x kubejs:mana_infused_gear', [
    'create:cogwheel',
    'create:brass_ingot',
    'botania:manasteel_ingot',
    'ars_nouveau:source_gem'
  ]).heated().id('aetherforge:mana_infused_gear_mixing')

  // Хроно-ядро Архитекторов (Акт II-V):
  // Вариант А — 4-шаговая сборочная линия Create Sequenced Assembly (выгодно!)
  const incCore = 'kubejs:incomplete_chrono_core'
  event.recipes.create.sequenced_assembly([
    Item.of('kubejs:chrono_core').withChance(100.0)
  ], 'create:precision_mechanism', [
    event.recipes.create.deploying(incCore, [incCore, 'thermal:signalum_ingot']),
    event.recipes.create.deploying(incCore, [incCore, 'thermal:lumium_ingot']),
    event.recipes.create.deploying(incCore, [incCore, 'ars_nouveau:source_gem']),
    event.recipes.create.pressing(incCore, incCore)
  ]).transitionalItem(incCore).loops(2).id('aetherforge:chrono_core_assembly')

  // Вариант Б — ручная сборка (дороже, чтобы автоматизация реально окупалась)
  event.shaped('kubejs:chrono_core', [
    'SLS',
    'MPM',
    'LGL'
  ], {
    S: 'thermal:signalum_ingot',
    L: 'thermal:lumium_ingot',
    M: 'kubejs:mana_infused_gear',
    P: 'create:precision_mechanism',
    G: 'ars_nouveau:source_gem_block'
  }).id('aetherforge:chrono_core_hand')

  // Кросс-мод синтез Арканной Эссенции и чернил Iron's Spells
  event.shapeless('4x irons_spellbooks:arcane_essence', [
    'ars_nouveau:source_gem',
    'botania:mana_powder',
    'forbidden_arcanus:arcane_crystal_dust',
    'minecraft:lapis_lazuli'
  ]).id('aetherforge:arcane_essence_synthesis')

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

  event.recipes.create.mixing('irons_spellbooks:legendary_ink', [
    'irons_spellbooks:epic_ink',
    '2x thermal:lumium_ingot',
    'botania:elementium_ingot'
  ]).superheated().id('aetherforge:legendary_ink_mixing')

  // Заводской синтез кристаллов Флюикса (AE2)
  event.recipes.create.mixing('2x ae2:fluix_crystal', [
    'ae2:certus_quartz_crystal',
    'minecraft:redstone',
    'minecraft:quartz',
    Fluid.of('minecraft:water', 250)
  ]).id('aetherforge:fluix_crystal_mixing')

  // Слиток Эфирия (Акт IV)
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

  // Квантовая Матрица (Акт IV-VI)
  event.shaped('2x kubejs:quantum_matrix', [
    'IPI',
    'CSC',
    'IUI'
  ], {
    I: 'kubejs:aetherium_ingot',
    P: 'mekanism:pellet_polonium',
    C: 'kubejs:chrono_core',
    S: 'ae2:singularity',
    U: 'mekanism:ultimate_control_circuit'
  }).id('aetherforge:quantum_matrix')

  // ==========================================================================
  // 2. СЮЖЕТНЫЕ УЛИКИ ТВИСТОВ (НЕ тратят трофеи боссов!)
  // ==========================================================================

  // ТВИСТ #1 (Акт II): Пломба Ордена Архитекторов (связывает Aether + Nether + Twilight)
  event.shapeless('kubejs:archivist_seal_proof', [
    'kubejs:solar_essence',
    'kubejs:ignis_ember',
    'kubejs:twilight_echo',
    'minecraft:paper'
  ])
    .keepIngredient('kubejs:solar_essence')
    .keepIngredient('kubejs:ignis_ember')
    .keepIngredient('kubejs:twilight_echo')
    .id('aetherforge:archivist_seal_proof')

  // ТВИСТ #2 (Акт IV): Диск «Проект Семя» (связывает Otherside + Alex's Caves + AE2 + Mekanism)
  event.shaped('kubejs:seed_datapad', [
    'UEU',
    'CAH',
    'UEU'
  ], {
    U: 'alexscaves:uranium',
    E: 'ae2:engineering_processor',
    C: 'kubejs:abyssal_catalyst',
    A: 'mekanism:alloy_atomic',
    H: 'deeperdarker:heart_of_the_deep'
  })
    .keepIngredient('kubejs:abyssal_catalyst')
    .keepIngredient('deeperdarker:heart_of_the_deep')
    .id('aetherforge:seed_datapad')

  // ==========================================================================
  // 3. ЧЕТЫРЕ ПЕЧАТИ АКТОВ I-IV (многоразовые каталитические ключи)
  // ==========================================================================

  // ПЕЧАТЬ I: Резонатор Маны (конец Акта I)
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

  // ПЕЧАТЬ II: Солнечное Ядро (конец Акта II — требует Хроно-ядро + Пломбу Ордена!)
  event.shaped('kubejs:seal_solar', [
    'LCL',
    'SKF',
    'TDI'
  ], {
    L: 'thermal:lumium_ingot',
    C: 'kubejs:chrono_core',
    S: 'kubejs:solar_essence',
    K: 'kubejs:seal_resonance',
    F: 'thermal:signalum_ingot',
    T: 'botania:terrasteel_ingot',
    D: 'forbidden_arcanus:deorum_ingot',
    I: 'kubejs:ignis_ember'
  }).keepIngredient('kubejs:seal_resonance').id('aetherforge:seal_solar')

  // ПЕЧАТЬ III: Протокол Предвестника (конец Акта III)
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

  // ПЕЧАТЬ IV: Матрица Разлома (конец Акта IV)
  event.shaped('kubejs:seal_rift', [
    'QMQ',
    'HKV',
    'IDI'
  ], {
    Q: 'mekanism:pellet_antimatter',
    M: 'kubejs:quantum_matrix',
    H: 'kubejs:harbinger_core',
    K: 'kubejs:seal_abyssal',
    V: 'kubejs:void_fragment',
    I: 'kubejs:aetherium_ingot',
    D: 'deeperdarker:heart_of_the_deep'
  }).keepIngredient('kubejs:seal_abyssal').id('aetherforge:seal_rift')

  // ==========================================================================
  // 4. ШЕСТЬ СФЕР СИНТЕЗА (АКТ V — мега-рубежи на 200-300ч геймплея!)
  // ==========================================================================

  // 1) Сфера Кинетики (Create + аддоны)
  event.shaped('kubejs:sphere_kinetics', [
    'WCW',
    'SPS',
    'EHE'
  ], {
    W: 'create:crushing_wheel',
    C: 'kubejs:chrono_core',
    S: 'create:steam_engine',
    P: 'create:precision_mechanism',
    E: 'create_enchantment_industry:hyper_experience_bottle',
    H: 'ars_creo:starbuncle_wheel'
  }).id('aetherforge:sphere_kinetics')

  // 2) Сфера Термодинамики (Thermal Series)
  event.shaped('kubejs:sphere_thermodynamics', [
    'ELE',
    'SFS',
    'ICI'
  ], {
    E: 'thermal:enderium_ingot',
    L: 'thermal:lumium_ingot',
    S: 'thermal:signalum_ingot',
    F: 'thermal:machine_frame',
    I: 'thermal:invar_ingot',
    C: 'kubejs:chrono_core'
  }).id('aetherforge:sphere_thermodynamics')

  // 3) Сфера Атома (Mekanism Nuclear & Antimatter)
  event.shaped('kubejs:sphere_atom', [
    'QMQ',
    'URU',
    'HAH'
  ], {
    Q: 'mekanism:pellet_antimatter',
    M: 'kubejs:quantum_matrix',
    U: 'mekanism:ultimate_control_circuit',
    R: 'mekanismgenerators:fission_reactor_casing',
    H: 'mekanism:hdpe_sheet',
    A: 'mekanism:alloy_atomic'
  }).id('aetherforge:sphere_atom')

  // 4) Сфера Данных (AE2 + все 3 техномагических моста!)
  event.shaped('kubejs:sphere_data', [
    'SMS',
    'ABC',
    'DMD'
  ], {
    S: 'ae2:singularity',
    M: 'kubejs:quantum_matrix',
    A: 'arseng:me_source_jar',
    B: 'appbot:fluix_mana_pool',
    C: 'appmek:chemical_storage_cell_16k',
    D: 'ae2:item_storage_cell_64k'
  }).id('aetherforge:sphere_data')

  // 5) Сфера Арканы (Ars Nouveau + Iron's Spells)
  event.shaped('kubejs:sphere_arcana', [
    'BWB',
    'LIL',
    'EAE'
  ], {
    B: 'ars_nouveau:source_gem_block',
    W: 'ars_nouveau:wilden_tribute',
    L: 'irons_spellbooks:legendary_ink',
    I: 'kubejs:aetherium_ingot',
    E: 'kubejs:twilight_echo',
    A: 'irons_spellbooks:arcane_essence'
  }).id('aetherforge:sphere_arcana')

  // 6) Сфера Древних Миров (Botania + Forbidden & Arcanus + все 4 измерения!)
  event.shaped('kubejs:sphere_ancients', [
    'FGE',
    'ASD',
    'UHU'
  ], {
    F: 'twilightforest:fiery_ingot',
    G: 'botania:gaia_ingot',
    E: 'aether:enchanted_gravitite',
    A: 'kubejs:aetherium_ingot',
    S: 'forbidden_arcanus:eternal_stella',
    D: 'deeperdarker:heart_of_the_deep',
    U: 'undergarden:forgotten_ingot',
    H: 'kubejs:abyssal_catalyst'
  }).id('aetherforge:sphere_ancients')

  // ==========================================================================
  // 5. ДВЕ ФИНАЛЬНЫЕ КОНЦОВКИ КАМПАНИИ (АКТ VI)
  // ==========================================================================

  // КОНЦОВКА А: Завет Гармонии — ✦ Сердце Эфирокузни ✦ (все 6 Сфер + Печати!)
  event.shaped('kubejs:aetherforge_heart', [
    '123',
    'RGF',
    '456'
  ], {
    1: 'kubejs:sphere_kinetics',
    2: 'kubejs:sphere_thermodynamics',
    3: 'kubejs:sphere_atom',
    4: 'kubejs:sphere_data',
    5: 'kubejs:sphere_arcana',
    6: 'kubejs:sphere_ancients',
    R: 'kubejs:seal_resonance',
    G: 'botania:gaia_ingot',
    F: 'kubejs:seal_rift'
  }).id('aetherforge:ending_aetherforge_heart')

  // КОНЦОВКА Б: Протокол Сингулярности — ✦ Корона Сингулярности ✦
  event.shaped('kubejs:singularity_crown', [
    '1M2',
    'SHF',
    '3Q4'
  ], {
    1: 'kubejs:sphere_kinetics',
    2: 'kubejs:sphere_thermodynamics',
    3: 'kubejs:sphere_atom',
    4: 'kubejs:sphere_data',
    M: 'kubejs:quantum_matrix',
    S: 'kubejs:seal_solar',
    H: 'kubejs:harbinger_core',
    F: 'kubejs:seal_rift',
    Q: 'kubejs:seal_abyssal'
  }).id('aetherforge:ending_singularity_crown')

  // ==========================================================================
  // 6. МЯГКИЙ ГЕЙТИНГ КЛЮЧЕВЫХ ПЕРЕХОДОВ (Печати возвращаются через keepIngredient!)
  // ==========================================================================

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
  // 7. ПОСТГЕЙМ-ТРОФЕИ (АКТ VI — открываются ЛЮБОЙ из двух концовок!)
  // ==========================================================================
  const endings = [
    { id: 'heart', item: 'kubejs:aetherforge_heart' },
    { id: 'crown', item: 'kubejs:singularity_crown' }
  ]

  endings.forEach(end => {
    event.shaped('create:creative_motor', [
      'IKI',
      'EHE',
      'IKI'
    ], {
      I: 'kubejs:aetherium_ingot',
      K: 'kubejs:sphere_kinetics',
      E: 'create:steam_engine',
      H: end.item
    }).keepIngredient(end.item).id(`aetherforge:post_creative_motor_${end.id}`)

    event.shaped('botania:creative_pool', [
      'IAI',
      'MHM',
      'IAI'
    ], {
      I: 'kubejs:aetherium_ingot',
      A: 'kubejs:sphere_ancients',
      M: 'botania:mana_pool',
      H: end.item
    }).keepIngredient(end.item).id(`aetherforge:post_creative_pool_${end.id}`)

    event.shaped('mekanism:creative_energy_cube', [
      'QAQ',
      'UHU',
      'III'
    ], {
      Q: 'mekanism:pellet_antimatter',
      A: 'kubejs:sphere_atom',
      U: 'mekanism:ultimate_control_circuit',
      H: end.item,
      I: 'kubejs:aetherium_ingot'
    }).keepIngredient(end.item).id(`aetherforge:post_creative_cube_${end.id}`)

    event.shaped('appbot:creative_mana_cell', [
      'IDI',
      'BHB',
      'III'
    ], {
      I: 'kubejs:aetherium_ingot',
      D: 'kubejs:sphere_data',
      B: 'appbot:mana_storage_cell_64k',
      H: end.item
    }).keepIngredient(end.item).id(`aetherforge:post_creative_mana_cell_${end.id}`)

    event.shaped('arseng:creative_source_cell', [
      'IRI',
      'SHS',
      'III'
    ], {
      I: 'kubejs:aetherium_ingot',
      R: 'kubejs:sphere_arcana',
      S: 'arseng:source_storage_cell_64k',
      H: end.item
    }).keepIngredient(end.item).id(`aetherforge:post_creative_source_cell_${end.id}`)
  })
})
