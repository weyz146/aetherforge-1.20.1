// ============================================================================
// AETHERFORGE: RIFT LEGACY - Boss Relics & Dungeon Loot Integration (LootJS)
// ============================================================================
// Гарантированный кооперативный дроп сюжетных трофеев с ключевых боссов
// (с альтернативными источниками в каждом Акте) + приятный лут в сундуках.

LootJS.modifiers(event => {
  // --------------------------------------------------------------------------
  // ОХОТА ПЕРВОПРОХОДЦА (Акт I-II) — Знак Первопроходца (Mowzie's Mobs & Aquamirae)
  // --------------------------------------------------------------------------
  event
    .addEntityLootModifier(
      'mowziesmobs:ferrous_wroughtnaut',
      'mowziesmobs:umvuthi',
      'mowziesmobs:frostmaw',
      'aquamirae:captain_cornelia'
    )
    .addLoot(Item.of('kubejs:expedition_crest', 2))

  // --------------------------------------------------------------------------
  // АКТ I — Сумеречное Эхо (Twilight Forest / BoMD / Iron's Spells)
  // --------------------------------------------------------------------------
  event
    .addEntityLootModifier(
      'twilightforest:lich',
      'bosses_of_mass_destruction:lich',
      'irons_spellbooks:dead_king'
    )
    .addLoot(Item.of('kubejs:twilight_echo', 2))

  // Бонусный шанс с Сумеречной Наги и мини-боссов Mowzie's Mobs
  event
    .addEntityLootModifier(
      'twilightforest:naga',
      'mowziesmobs:ferrous_wroughtnaut',
      'mowziesmobs:umvuthi'
    )
    .randomChance(0.35)
    .addLoot('kubejs:twilight_echo')

  // --------------------------------------------------------------------------
  // АКТ II — Солнечная Эссенция Эфира и Негасимый Уголь Игниса
  // --------------------------------------------------------------------------
  event
    .addEntityLootModifier(
      'aether:sun_spirit',
      'twilightforest:snow_queen'
    )
    .addLoot(Item.of('kubejs:solar_essence', 2))

  event
    .addEntityLootModifier(
      'aether:valkyrie_queen',
      'twilightforest:ur_ghast'
    )
    .addLoot('kubejs:solar_essence')

  event
    .addEntityLootModifier(
      'cataclysm:ignis',
      'cataclysm:netherite_monstrosity'
    )
    .addLoot(Item.of('kubejs:ignis_ember', 2))

  event
    .addEntityLootModifier(
      'twilightforest:hydra',
      'bosses_of_mass_destruction:gauntlet'
    )
    .addLoot('kubejs:ignis_ember')

  // --------------------------------------------------------------------------
  // АКТ III — Глубинный Катализатор (Cataclysm / Undergarden / BoMD / Aquamirae)
  // --------------------------------------------------------------------------
  event
    .addEntityLootModifier(
      'cataclysm:the_leviathan',
      'cataclysm:ancient_remnant'
    )
    .addLoot(Item.of('kubejs:abyssal_catalyst', 2))

  event
    .addEntityLootModifier(
      'undergarden:forgotten_guardian',
      'bosses_of_mass_destruction:void_blossom'
    )
    .addLoot('kubejs:abyssal_catalyst')

  event
    .addEntityLootModifier('aquamirae:captain_cornelia')
    .randomChance(0.75)
    .addLoot('kubejs:abyssal_catalyst')

  // --------------------------------------------------------------------------
  // АКТ IV — Ядро Предвестника и Фрагмент Пустоты (Эндгейм-боссы)
  // --------------------------------------------------------------------------
  event
    .addEntityLootModifier('cataclysm:the_harbinger')
    .addLoot(Item.of('kubejs:harbinger_core', 2))

  event
    .addEntityLootModifier('cataclysm:maledictus')
    .addLoot('kubejs:harbinger_core')

  event
    .addEntityLootModifier(
      'cataclysm:ender_guardian',
      'bosses_of_mass_destruction:obsidilith'
    )
    .addLoot(Item.of('kubejs:void_fragment', 2))

  event
    .addEntityLootModifier('minecraft:warden')
    .randomChance(0.75)
    .addLoot('kubejs:void_fragment')

  // --------------------------------------------------------------------------
  // Сундуки данжей и руин (Lootr): редкие техномагические находки
  // --------------------------------------------------------------------------
  event
    .addLootTypeModifier(LootType.CHEST)
    .randomChance(0.22)
    .addWeightedLoot([1, 2], [
      Item.of('irons_spellbooks:arcane_essence', 2).withChance(32),
      Item.of('ars_nouveau:source_gem', 2).withChance(28),
      Item.of('create:andesite_alloy', 4).withChance(25),
      Item.of('waystones:warp_scroll', 1).withChance(15)
    ])

  event
    .addLootTypeModifier(LootType.CHEST)
    .randomChance(0.06)
    .addWeightedLoot(1, [
      Item.of('kubejs:mana_infused_gear').withChance(40),
      Item.of('forbidden_arcanus:arcane_crystal').withChance(35),
      Item.of('apotheosis:gem_dust', 2).withChance(25)
    ])
})
