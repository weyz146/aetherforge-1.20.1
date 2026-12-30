// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - Balanced Technomagic & Adventure Progression
// ============================================================================
// Линейный стержень 6 Актов с широкой свободой развития модов:
// Create 6.0.8 (+ Crafts & Additions, Steam 'n' Rails, Enchantment Industry, Ars Creo)
//   -> Thermal Series + Immersive Aircraft + Forbidden & Arcanus + Botania Alfheim
//   -> Mekanism + Applied Energistics 2 (+ 3 магических моста) + Alex's Caves + Undergarden
//   -> Nuclear/Antimatter + Deeper & Darker (Otherside) + The End + Apotheosis Mythic
//   -> 6 Сфер Синтеза + 2 Концовки + 5 Творческих Постгейм-трофеев!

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

  // Запасной Кодекс Архитекторов (Patchouli — лор и досье героев)
  event.shapeless(
    Item.of('patchouli:guide_book', '{"patchouli:book":"patchouli:architect_codex"}'),
    ['minecraft:book', 'minecraft:amethyst_shard', 'minecraft:copper_ingot']
  ).id('aetherforge:craft_architect_codex')

  // ==========================================================================
  // 1. ПРОМЕЖУТОЧНЫЕ ТЕХНОМАГИЧЕСКИЕ УЗЛЫ И КРОСС-МОД АВТОМАТИЗАЦИЯ
  // ==========================================================================

  // Мана-шестерня (Акт I: Create + Botania + Ars Nouveau)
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

  // Хроно-ядро Архитекторов (Акт II–V: связывает Create + Crafts & Additions + Thermal + Ars!)
  // Вариант А — 4-шаговая сборочная линия Create Sequenced Assembly (самый выгодный!)
  let incCore = 'kubejs:incomplete_chrono_core'
  event.recipes.create.sequenced_assembly([
    Item.of('kubejs:chrono_core').withChance(100.0)
  ], 'create:precision_mechanism', [
    event.recipes.create.deploying(incCore, [incCore, 'createaddition:capacitor']),
    event.recipes.create.deploying(incCore, [incCore, 'thermal:signalum_ingot']),
    event.recipes.create.deploying(incCore, [incCore, 'thermal:lumium_ingot']),
    event.recipes.create.pressing(incCore, incCore)
  ]).transitionalItem(incCore).loops(2).id('aetherforge:chrono_core_assembly')

  // Вариант Б — ручная сборка (дороже, чтобы конвейер Create реально окупался)
  event.shaped('kubejs:chrono_core', [
    'SLS',
    'CPC',
    'MGL'
  ], {
    S: 'thermal:signalum_ingot',
    L: 'thermal:lumium_ingot',
    C: 'createaddition:capacitor',
    P: 'create:precision_mechanism',
    M: 'kubejs:mana_infused_gear',
    G: 'ars_nouveau:source_gem_block'
  }).id('aetherforge:chrono_core_hand')

  // Кросс-мод синтез магии и фабричных материалов (взаимная польза всех школ!)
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

  // Алхимия Create + Ars + Botania -> Пыль Мундабитура (Forbidden & Arcanus) и Пыль Самоцветов (Apotheosis)
  event.recipes.create.mixing('4x forbidden_arcanus:mundabitur_dust', [
    'ars_nouveau:source_gem',
    'botania:mana_powder',
    'minecraft:redstone',
    'minecraft:bone_meal'
  ]).id('aetherforge:mundabitur_dust_mixing')

  event.recipes.create.mixing('2x apotheosis:gem_dust', [
    'minecraft:amethyst_shard',
    'ars_nouveau:source_gem',
    'forbidden_arcanus:arcane_crystal_dust'
  ]).heated().id('aetherforge:gem_dust_mixing')

  // Заводской синтез кристаллов Флюикса (AE2)
  event.recipes.create.mixing('2x ae2:fluix_crystal', [
    'ae2:certus_quartz_crystal',
    'minecraft:redstone',
    'minecraft:quartz',
    Fluid.of('minecraft:water', 250)
  ]).id('aetherforge:fluix_crystal_mixing')

  // Слиток Эфирия (Акт IV: союз всех 6 технологических и магических школ)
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

  // Квантовая Матрица (Акт IV–VI: теперь включает Неодим из Магнитных пещер Alex's Caves!)
  event.shaped('2x kubejs:quantum_matrix', [
    'NPN',
    'CSC',
    'IUI'
  ], {
    N: 'alexscaves:scarlet_neodymium_ingot',
    P: 'mekanism:pellet_polonium',
    C: 'kubejs:chrono_core',
    S: 'ae2:singularity',
    I: 'kubejs:aetherium_ingot',
    U: 'mekanism:ultimate_control_circuit'
  }).id('aetherforge:quantum_matrix')

  // ==========================================================================
  // 2. СЮЖЕТНЫЕ УЛИКИ ТВИСТОВ (НЕ тратят трофеи боссов!)
  // ==========================================================================

  // ТВИСТ #1 (Акт II): Пломба Ордена Архитекторов (Aether + Nether + Twilight)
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

  // ТВИСТ #2 (Акт IV): Диск «Проект Семя» (Otherside + Toxic Caves Uranium + AE2 + Mekanism)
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
  // 3. ЧЕТЫРЕ ПЕЧАТИ АКТОВ I–IV (многоразовые каталитические ключи)
  // ==========================================================================

  // ПЕЧАТЬ I: Резонатор Маны (конец Акта I: Create + Ars + Botania + Iron's + Twilight)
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

  // ПЕЧАТЬ II: Солнечное Ядро (конец Акта II: Thermal + Хроно-ядро + Aether + Nether + Botania + F&A)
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

  // ПЕЧАТЬ III: Протокол Предвестника (конец Акта III: Mekanism + AE2 + Undergarden + Gaia + Cataclysm)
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

  // ПЕЧАТЬ IV: Матрица Разлома (конец Акта IV: Antimatter + Quantum Matrix + Harbinger + End + Otherside)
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
  // 4. ШЕСТЬ СФЕР СИНТЕЗА (АКТ V — объединяют ВСЕ ключевые моды сборки!)
  // ==========================================================================

  // 1) Сфера Кинетики (Create + Steam 'n' Rails + Crafts & Additions + Enchantment Industry + Ars Creo + Immersive Aircraft!)
  event.shaped('kubejs:sphere_kinetics', [
    'WCR',
    'SPM',
    'EHA'
  ], {
    W: 'create:crushing_wheel',
    C: 'kubejs:chrono_core',
    R: 'create:railway_casing',
    S: 'create:steam_engine',
    P: 'immersive_aircraft:enhanced_propeller',
    M: 'createaddition:electric_motor',
    E: 'create_enchantment_industry:hyper_experience_bottle',
    H: 'ars_creo:starbuncle_wheel',
    A: 'create:precision_mechanism'
  }).id('aetherforge:sphere_kinetics')

  // 2) Сфера Термодинамики (Thermal Series)
  event.shaped('kubejs:sphere_thermodynamics', [
    'ELE',
    'SFS',
    'RCR'
  ], {
    E: 'thermal:enderium_ingot',
    L: 'thermal:lumium_ingot',
    S: 'thermal:signalum_ingot',
    F: 'thermal:machine_frame',
    R: 'thermal:rf_coil',
    C: 'kubejs:chrono_core'
  }).id('aetherforge:sphere_thermodynamics')

  // 3) Сфера Атома (Mekanism Nuclear & Antimatter + Alex's Caves Uranium & Neodymium!)
  event.shaped('kubejs:sphere_atom', [
    'QMQ',
    'URU',
    'NXH'
  ], {
    Q: 'mekanism:pellet_antimatter',
    M: 'kubejs:quantum_matrix',
    U: 'mekanism:ultimate_control_circuit',
    R: 'mekanismgenerators:fission_reactor_casing',
    N: 'alexscaves:scarlet_neodymium_ingot',
    X: 'alexscaves:uranium',
    H: 'mekanism:hdpe_sheet'
  }).id('aetherforge:sphere_atom')

  // 4) Сфера Данных (AE2 + все 3 техномагических моста!)
  event.shaped('kubejs:sphere_data', [
    'SMS',
    'ABC',
    'DKD'
  ], {
    S: 'ae2:singularity',
    M: 'kubejs:quantum_matrix',
    A: 'arseng:me_source_jar',
    B: 'appbot:fluix_mana_pool',
    C: 'appmek:chemical_storage_cell_16k',
    D: 'ae2:item_storage_cell_64k',
    K: 'ae2:controller'
  }).id('aetherforge:sphere_data')

  // 5) Сфера Арканы (Ars Nouveau + Iron's Spells + Apotheosis Mythic!)
  event.shaped('kubejs:sphere_arcana', [
    'BWB',
    'LML',
    'EAE'
  ], {
    B: 'ars_nouveau:source_gem_block',
    W: 'ars_nouveau:wilden_tribute',
    L: 'irons_spellbooks:legendary_ink',
    M: 'apotheosis:mythic_material',
    E: 'kubejs:twilight_echo',
    A: 'kubejs:aetherium_ingot'
  }).id('aetherforge:sphere_arcana')

  // 6) Сфера Древних Миров (Botania + F&A + Twilight + Aether + Undergarden + Otherside + Mowzie/Aquamirae + Cataclysm!)
  event.shaped('kubejs:sphere_ancients', [
    'FGE',
    'XSD',
    'UHU'
  ], {
    F: 'twilightforest:fiery_ingot',
    G: 'botania:gaia_ingot',
    E: 'aether:enchanted_gravitite',
    X: 'kubejs:expedition_crest',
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
  // 6. ГЕРМЕТИЧНЫЙ БАЛАНС ПЕРЕХОДОВ АКТ I -> II -> III -> IV (без лазеек!)
  //    Все Печати и Знак Первопроходца возвращаются через keepIngredient!
  // ==========================================================================

  // АКТ I -> II: Waystones (требует техномагию Create + Мана-шестерню)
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

  // АКТ II: Thermal Machine Frame (открывается Печатью I, выход ×2!)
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

  // АКТ II (МАГИЯ): Алтарь Террастали Botania (открывает Террасталь и Альфхейм!)
  event.remove({ output: 'botania:terra_plate' })
  event.shaped('botania:terra_plate', [
    'L1L',
    'WFE',
    'MMM'
  ], {
    L: 'minecraft:lapis_block',
    1: 'kubejs:seal_resonance',
    W: 'botania:rune_water',
    F: 'botania:rune_fire',
    E: 'botania:rune_earth',
    M: 'botania:manasteel_ingot'
  }).keepIngredient('kubejs:seal_resonance').id('aetherforge:gated_terra_plate')

  // АКТ II (МАГИЯ): Книга Подмастерья Ars Nouveau (Тир 2 магии — сохраняет все заклинания!)
  event.remove({ output: 'ars_nouveau:apprentice_spell_book' })
  event.shapeless('ars_nouveau:apprentice_spell_book', [
    'ars_nouveau:novice_spell_book',
    'kubejs:seal_resonance',
    'ars_nouveau:source_gem_block',
    'create:brass_ingot',
    'minecraft:diamond',
    'minecraft:diamond',
    'minecraft:blaze_rod',
    'minecraft:obsidian'
  ])
    .keepIngredient('kubejs:seal_resonance')
    .modifyResult((grid, result) => {
      let book = grid.find('ars_nouveau:novice_spell_book')
      return book && book.nbt ? result.withNBT(book.nbt) : result
    })
    .id('aetherforge:gated_ars_apprentice')

  // АКТ II (МАГИЯ): Кузница Гефеста (Forbidden & Arcanus)
  event.remove({ output: 'forbidden_arcanus:hephaestus_forge' })
  event.shaped('forbidden_arcanus:hephaestus_forge', [
    'D1D',
    'ISI',
    'CCC'
  ], {
    D: 'forbidden_arcanus:mundabitur_dust',
    1: 'kubejs:seal_resonance',
    I: 'thermal:invar_ingot',
    S: 'minecraft:smithing_table',
    C: 'forbidden_arcanus:arcane_chiseled_polished_darkstone'
  }).keepIngredient('kubejs:seal_resonance').id('aetherforge:gated_hephaestus_forge')

  // АКТ II: Двигатель Воздушных Судов (Immersive Aircraft — Create + Thermal RF!)
  event.remove({ output: 'immersive_aircraft:engine' })
  event.shaped('immersive_aircraft:engine', [
    'BPB',
    'RFR',
    'BCB'
  ], {
    B: 'create:brass_ingot',
    P: 'create:precision_mechanism',
    R: 'thermal:rf_coil',
    F: 'minecraft:blast_furnace',
    C: 'createaddition:capacitor'
  }).id('aetherforge:gated_aircraft_engine')

  // АКТ III: Mekanism Metallurgic Infuser (закрывает лазейку раннего Mekanism!)
  event.remove({ output: 'mekanism:metallurgic_infuser' })
  event.shaped('mekanism:metallurgic_infuser', [
    'IFI',
    'R2R',
    'IOI'
  ], {
    I: 'thermal:invar_ingot',
    F: 'thermal:machine_frame',
    R: 'thermal:rf_coil',
    2: 'kubejs:seal_solar',
    O: '#forge:ingots/osmium'
  }).keepIngredient('kubejs:seal_solar').id('aetherforge:gated_mek_infuser')

  // АКТ III: Mekanism Steel Casing (выход ×2!)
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

  // АКТ III: Mekanism Wind Generator (закрывает читерный пассивный RF в День 1!)
  event.remove({ output: 'mekanismgenerators:wind_generator' })
  event.shaped('mekanismgenerators:wind_generator', [
    ' P ',
    'OAO',
    'ERE'
  ], {
    P: 'create:propeller',
    O: '#forge:ingots/osmium',
    A: 'mekanism:alloy_infused',
    E: 'mekanism:energy_tablet',
    R: 'thermal:rf_coil'
  }).id('aetherforge:gated_mek_wind_gen')

  // АКТ III: AE2 Inscriber (закрывает лазейку ad-hoc ME-сети в Акте I–II!)
  event.remove({ output: 'ae2:inscriber' })
  event.shaped('ae2:inscriber', [
    'IPI',
    'F2C',
    'IPI'
  ], {
    I: 'thermal:invar_ingot',
    P: 'create:mechanical_press',
    F: 'thermal:machine_frame',
    2: 'kubejs:seal_solar',
    C: 'ae2:fluix_crystal'
  }).keepIngredient('kubejs:seal_solar').id('aetherforge:gated_ae2_inscriber')

  // АКТ III: AE2 Energy Acceptor (связывает Thermal RF + Мана-шестерню -> AE2!)
  event.remove({ output: 'ae2:energy_acceptor' })
  event.shaped('ae2:energy_acceptor', [
    'IGI',
    'RMR',
    'IFI'
  ], {
    I: 'thermal:invar_ingot',
    G: 'ae2:quartz_glass',
    R: 'thermal:rf_coil',
    M: 'kubejs:mana_infused_gear',
    F: 'ae2:fluix_crystal'
  }).id('aetherforge:gated_ae2_acceptor')

  // АКТ III: AE2 ME Controller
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

  // АКТ III: Катализатор Подсада (The Undergarden — экспедиционный ключ Акта III!)
  // Требует Печать II и Знак Первопроходца (Mowzie/Aquamirae) — ОБА НЕ тратятся!
  event.remove({ output: 'undergarden:catalyst' })
  event.shaped('undergarden:catalyst', [
    'GSG',
    'T2X',
    'GDG'
  ], {
    G: 'minecraft:gold_ingot',
    S: 'thermal:signalum_ingot',
    T: 'botania:terrasteel_ingot',
    2: 'kubejs:seal_solar',
    X: 'kubejs:expedition_crest',
    D: 'minecraft:diamond'
  })
    .keepIngredient('kubejs:seal_solar')
    .keepIngredient('kubejs:expedition_crest')
    .id('aetherforge:gated_undergarden_catalyst')

  // АКТ III (МАГИЯ): Книга Архимага Ars Nouveau (Тир 3 — сохраняет все заклинания!)
  event.remove({ output: 'ars_nouveau:archmage_spell_book' })
  event.shapeless('ars_nouveau:archmage_spell_book', [
    'ars_nouveau:apprentice_spell_book',
    'kubejs:seal_solar',
    'ars_nouveau:wilden_tribute',
    'botania:terrasteel_ingot',
    'minecraft:nether_star',
    'minecraft:totem_of_undying',
    'minecraft:ender_pearl'
  ])
    .keepIngredient('kubejs:seal_solar')
    .modifyResult((grid, result) => {
      let book = grid.find('ars_nouveau:apprentice_spell_book')
      return book && book.nbt ? result.withNBT(book.nbt) : result
    })
    .id('aetherforge:gated_ars_archmage')

  // АКТ III (МАГИЯ): Пилон Гайи Botania (призыв Стража Гайи I и II!)
  event.remove({ output: 'botania:gaia_pylon' })
  event.shaped('botania:gaia_pylon', [
    ' D ',
    'E2E',
    ' P '
  ], {
    D: 'botania:pixie_dust',
    E: 'botania:elementium_ingot',
    2: 'kubejs:seal_solar',
    P: 'botania:mana_pylon'
  }).keepIngredient('kubejs:seal_solar').id('aetherforge:gated_gaia_pylon')

  // АКТ III (ЭКИПИРОВКА): Стол Перековки Apotheosis (перековка артефактов!)
  event.remove({ output: 'apotheosis:reforging_table' })
  event.shaped('apotheosis:reforging_table', [
    'G2G',
    'EFE',
    'NNN'
  ], {
    G: 'apotheosis:gem_dust',
    2: 'kubejs:seal_solar',
    E: 'minecraft:enchanting_table',
    F: 'thermal:machine_frame',
    N: 'minecraft:nether_bricks'
  }).keepIngredient('kubejs:seal_solar').id('aetherforge:gated_apotheosis_reforging')

  // АКТ IV (ЯДЕРКА): Корпус Реактора Деления Mekanism (выход ×4, Печать III не тратится!)
  event.remove({ output: 'mekanismgenerators:fission_reactor_casing' })
  event.shaped('4x mekanismgenerators:fission_reactor_casing', [
    'LAL',
    'S3S',
    'LAL'
  ], {
    L: '#forge:ingots/lead',
    A: 'mekanism:alloy_atomic',
    S: 'mekanism:steel_casing',
    3: 'kubejs:seal_abyssal'
  }).keepIngredient('kubejs:seal_abyssal').id('aetherforge:gated_fission_casing')

  // АКТ IV (АНТИМАТЕРИЯ): Корпус Камеры SPS Mekanism (выход ×4, Печать III не тратится!)
  event.remove({ output: 'mekanism:sps_casing' })
  event.shaped('4x mekanism:sps_casing', [
    'HPH',
    'I3I',
    'HPH'
  ], {
    H: 'mekanism:hdpe_sheet',
    P: 'mekanism:pellet_polonium',
    I: 'kubejs:aetherium_ingot',
    3: 'kubejs:seal_abyssal'
  }).keepIngredient('kubejs:seal_abyssal').id('aetherforge:gated_sps_casing')

  // АКТ IV: Шлем MekaSuit (Эфирий + Полоний + Печать III)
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
  let endings = [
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

  // ==========================================================================
  // 8. ИНТЕГРАЦИЯ v2.1 — БОЕВОЙ РЕЗОНАНС И НАВИГАЦИЯ (Save-Safe!)
  // ==========================================================================

  // Свиток Перековки Талантов (доступен с Акта I — свободный сброс Древа Резонанса!)
  event.shaped('kubejs:talent_reset_scroll', [
    'ALA',
    'PEP',
    'ALA'
  ], {
    A: 'minecraft:amethyst_shard',
    L: 'minecraft:lapis_lazuli',
    P: 'minecraft:paper',
    E: 'irons_spellbooks:arcane_essence'
  }).id('aetherforge:talent_reset_scroll')

  // Explorer's Compass (Акт II — открывается Печатью I поверх Nature's Compass, Печать НЕ тратится!)
  event.remove({ output: 'explorerscompass:explorerscompass' })
  event.shaped('explorerscompass:explorerscompass', [
    'BEB',
    'RNR',
    'BCB'
  ], {
    B: 'create:brass_ingot',
    E: 'minecraft:ender_eye',
    R: 'kubejs:seal_resonance',
    N: 'naturescompass:naturescompass',
    C: 'minecraft:cobweb'
  }).keepIngredient('kubejs:seal_resonance').id('aetherforge:gated_explorers_compass')

  // ==========================================================================
  // 9. ЭТАП 4 (v3.0.0) — АКТ VII «ПРОТОКОЛ ОМЕГА» И АКТ VIII «ВЕЧНЫЕ АРХИТЕКТОРЫ»
  // ==========================================================================

  // 1) Осколок Протокола Омега (открывается сразу после любой концовки Акта VI — Сердце/Корона не тратятся!)
  endings.forEach(end => {
    event.shaped('kubejs:omega_shard', [
      'AQA',
      'EHE',
      'IMI'
    ], {
      A: 'mekanism:pellet_antimatter',
      Q: 'ae2:singularity',
      E: 'deeperdarker:reinforced_echo_shard',
      H: end.item,
      I: 'kubejs:aetherium_ingot',
      M: 'kubejs:quantum_matrix'
    }).keepIngredient(end.item).id(`aetherforge:act7_omega_shard_${end.id}`)
  })

  // 2) Призма Шести Пещер (объединяет ВСЕ 6 биомов Alex's Caves!)
  event.shaped('kubejs:primordial_prism', [
    'NTU',
    'PSE',
    'DAC'
  ], {
    N: 'alexscaves:scarlet_neodymium_ingot',
    T: 'alexscaves:tectonic_shard',
    U: 'alexscaves:uranium',
    P: 'alexscaves:pearl',
    S: 'ae2:singularity',
    E: 'alexscaves:azure_neodymium_ingot',
    D: 'alexscaves:pure_darkness',
    A: 'kubejs:aetherium_ingot',
    C: 'alexscaves:sweet_tooth'
  }).id('aetherforge:act7_primordial_prism')

  // 3) Печать Кузницы Богов (Forbidden & Arcanus Tier IV + Gaia II + Iron's Eldritch + Ars + Deeper & Darker)
  event.shaped('kubejs:hephaestus_emblem', [
    'DGD',
    'ESH',
    'IWI'
  ], {
    D: 'forbidden_arcanus:dark_nether_star',
    G: 'botania:gaia_ingot',
    E: 'irons_spellbooks:eldritch_manuscript',
    S: 'forbidden_arcanus:eternal_stella',
    H: 'deeperdarker:soul_crystal',
    I: 'kubejs:aetherium_ingot',
    W: 'ars_nouveau:wilden_tribute'
  }).id('aetherforge:act7_hephaestus_emblem')

  // 4) Клеймо Пантеона Катаклизма (трофеи великих боссов L_Ender's Cataclysm; редкие реликвии не тратятся!)
  event.shaped('kubejs:cataclysm_sigil', [
    'ICW',
    'VHB',
    'MAE'
  ], {
    I: 'cataclysm:ignitium_ingot',
    C: 'cataclysm:cursium_ingot',
    W: 'cataclysm:witherite_ingot',
    V: 'cataclysm:void_core',
    H: 'kubejs:harbinger_core',
    B: 'cataclysm:sandstorm_in_a_bottle',
    M: 'cataclysm:monstrous_horn',
    A: 'kubejs:aetherium_ingot',
    E: 'cataclysm:abyssal_egg'
  })
    .keepIngredient('kubejs:harbinger_core')
    .keepIngredient('cataclysm:sandstorm_in_a_bottle')
    .id('aetherforge:act7_cataclysm_sigil')

  // 5) Ключ Нулевой Итерации (#0) — кульминация Акта VII (объединяет все 4 ветви Омега + AE2 256k + Печать IV)
  event.shaped('kubejs:omega_codex_key', [
    'OPC',
    'HRG',
    'EKE'
  ], {
    O: 'kubejs:omega_shard',
    P: 'kubejs:primordial_prism',
    C: 'kubejs:cataclysm_sigil',
    H: 'kubejs:hephaestus_emblem',
    R: 'kubejs:seal_rift',
    G: 'ae2:256k_crafting_storage',
    E: 'deeperdarker:reinforced_echo_shard',
    K: 'kubejs:aetherium_ingot'
  }).keepIngredient('kubejs:seal_rift').id('aetherforge:act7_omega_codex_key')

  // 6) Эпилог I (Акт VIII): Семя Живого Мира — Завет Жизни
  event.shaped('kubejs:architect_worldseed', [
    'LSL',
    'PKA',
    'IGI'
  ], {
    L: 'botania:life_essence',
    S: 'ars_nouveau:source_gem_block',
    P: 'kubejs:primordial_prism',
    K: 'kubejs:omega_codex_key',
    A: 'kubejs:sphere_ancients',
    I: 'kubejs:aetherium_ingot',
    G: 'botania:gaia_ingot'
  }).keepIngredient('kubejs:omega_codex_key').id('aetherforge:act8_architect_worldseed')

  // 7) Эпилог II (Акт VIII): Астролябия Вечных Врат — Завет Странников
  event.shaped('kubejs:astral_astrolabe', [
    'QSQ',
    'DKC',
    'IMI'
  ], {
    Q: 'ae2:quantum_link',
    S: 'ae2:spatial_anchor',
    D: 'kubejs:sphere_data',
    K: 'kubejs:omega_codex_key',
    C: 'kubejs:chrono_core',
    I: 'kubejs:aetherium_ingot',
    M: 'mekanism:qio_drive_supermassive'
  }).keepIngredient('kubejs:omega_codex_key').id('aetherforge:act8_astral_astrolabe')

  // 8) Высший Финал (Акт VIII): ✦ Монолит Вечных Архитекторов ✦ (Завет Единства)
  event.shaped('kubejs:eternal_monolith', [
    'WKA',
    'OHE',
    'ICI'
  ], {
    W: 'kubejs:architect_worldseed',
    K: 'kubejs:omega_codex_key',
    A: 'kubejs:astral_astrolabe',
    O: 'kubejs:omega_shard',
    H: 'kubejs:hephaestus_emblem',
    E: 'mekanism:pellet_antimatter',
    I: 'kubejs:aetherium_ingot',
    C: 'kubejs:cataclysm_sigil'
  })
    .keepIngredient('kubejs:omega_codex_key')
    .keepIngredient('kubejs:architect_worldseed')
    .keepIngredient('kubejs:astral_astrolabe')
    .id('aetherforge:act8_eternal_monolith')

  // ==========================================================================
  // 10. АЛЬТЕРНАТИВНЫЕ ТЕХНО- И МАГ-ПУТИ (v3.2 — строго внутри своих Актов!)
  //     Награждают автоматизацию Create и мастерство магов без пропуска Актов!
  // ==========================================================================

  // А) Конвейерная линия Create Sequenced Assembly для Квантовой Матрицы (выход ×3 вместо ×2!)
  event.recipes.create.sequenced_assembly([
    Item.of('3x kubejs:quantum_matrix').withChance(100.0)
  ], 'kubejs:chrono_core', [
    event.recipes.create.deploying(incCore, [incCore, 'alexscaves:scarlet_neodymium_ingot']),
    event.recipes.create.deploying(incCore, [incCore, 'mekanism:pellet_polonium']),
    event.recipes.create.deploying(incCore, [incCore, 'ae2:singularity']),
    event.recipes.create.deploying(incCore, [incCore, 'kubejs:aetherium_ingot']),
    event.recipes.create.deploying(incCore, [incCore, 'mekanism:ultimate_control_circuit']),
    event.recipes.create.pressing(incCore, incCore)
  ]).transitionalItem(incCore).loops(1).id('aetherforge:alt_quantum_matrix_assembly')

  // Б) Сверхнагретое смешивание Create для Осколка Омега (Акт VII: экономит ресурсы при авто-линии, выход ×2!)
  endings.forEach(end => {
    event.recipes.create.mixing('2x kubejs:omega_shard', [
      'mekanism:pellet_antimatter',
      'ae2:singularity',
      '2x deeperdarker:reinforced_echo_shard',
      '2x kubejs:aetherium_ingot',
      'kubejs:quantum_matrix',
      end.item
    ]).superheated().id(`aetherforge:alt_omega_shard_mixing_${end.id}`)
  })

  // В) Алхимическая Сверхнагретая Призма Шести Пещер (Create + Мана-шестерня, экономит AE2 Singularity!)
  event.recipes.create.mixing('kubejs:primordial_prism', [
    'alexscaves:scarlet_neodymium_ingot',
    'alexscaves:azure_neodymium_ingot',
    'alexscaves:tectonic_shard',
    'alexscaves:uranium',
    'alexscaves:pearl',
    'alexscaves:pure_darkness',
    'alexscaves:sweet_tooth',
    'kubejs:mana_infused_gear',
    'kubejs:aetherium_ingot'
  ]).superheated().id('aetherforge:alt_primordial_prism_mixing')

  // Г) Чисто магический путь для Печати Кузницы Богов (Архимаг + Драконья книга + Кость Гайи не тратятся!)
  event.shaped('kubejs:hephaestus_emblem', [
    'DGD',
    'BMR',
    'IEI'
  ], {
    D: 'forbidden_arcanus:dark_nether_star',
    G: 'botania:gaia_ingot',
    B: 'ars_nouveau:archmage_spell_book',
    M: 'botania:dice',
    R: 'irons_spellbooks:dragonskin_spell_book',
    I: 'kubejs:aetherium_ingot',
    E: 'irons_spellbooks:eldritch_manuscript'
  })
    .keepIngredient('ars_nouveau:archmage_spell_book')
    .keepIngredient('irons_spellbooks:dragonskin_spell_book')
    .keepIngredient('botania:dice')
    .id('aetherforge:alt_hephaestus_emblem_archmage')

  // ==========================================================================
  // 11. КОМАНДНЫЙ ЗАЛ ТРОФЕЕВ («МУЗЕЙ ПРОГРЕССА», v3.3.0 — 8 3D-Монументов!)
  //     Первую копию отряд получает автоматически, а дополнительные копии
  //     крафтятся строго по своему Акту (Печать/Артефакт НЕ тратится!).
  // ==========================================================================
  let monumentKeys = [
    { out: 'kubejs:monument_act1', key: 'kubejs:seal_resonance',   id: 'aetherforge:monument_act1' },
    { out: 'kubejs:monument_act2', key: 'kubejs:seal_solar',       id: 'aetherforge:monument_act2' },
    { out: 'kubejs:monument_act3', key: 'kubejs:seal_abyssal',     id: 'aetherforge:monument_act3' },
    { out: 'kubejs:monument_act4', key: 'kubejs:seal_rift',        id: 'aetherforge:monument_act4' },
    { out: 'kubejs:monument_act5', key: 'kubejs:sphere_ancients',  id: 'aetherforge:monument_act5_anc' },
    { out: 'kubejs:monument_act5', key: 'kubejs:sphere_atom',      id: 'aetherforge:monument_act5_atom' },
    { out: 'kubejs:monument_act6', key: 'kubejs:aetherforge_heart', id: 'aetherforge:monument_act6_heart' },
    { out: 'kubejs:monument_act6', key: 'kubejs:singularity_crown', id: 'aetherforge:monument_act6_crown' },
    { out: 'kubejs:monument_act7', key: 'kubejs:omega_codex_key',  id: 'aetherforge:monument_act7' },
    { out: 'kubejs:monument_act8', key: 'kubejs:eternal_monolith', id: 'aetherforge:monument_act8' }
  ]
  monumentKeys.forEach(mk => {
    event.shaped(mk.out, [
      ' A ',
      'GKG',
      'SSS'
    ], {
      A: 'minecraft:amethyst_shard',
      G: 'minecraft:gold_ingot',
      K: mk.key,
      S: 'minecraft:stone_bricks'
    }).keepIngredient(mk.key).id(mk.id)
  })
})
