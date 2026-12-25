// ============================================================================
// AETHERFORGE: RIFT LEGACY - Custom Progression Items & Relics (Startup Script)
// ============================================================================
// Все сюжетные Печати, трофеи боссов и техномагические компоненты сборки.
// Используют ванильные базовые текстуры с уникальной окраской и свечением (glow),
// чтобы гарантированно отображаться красиво без сторонних ресурспаков.

StartupEvents.registry('item', event => {
  // --------------------------------------------------------------------------
  // Промежуточные техномагические компоненты
  // --------------------------------------------------------------------------
  event
    .create('mana_infused_gear')
    .displayName('§bМана-шестерня Архитекторов')
    .texture('minecraft:item/clock_00')
    .color(0, 0x4FD1FF)
    .maxStackSize(64)
    .rarity('uncommon')

  event
    .create('aetherium_blend')
    .displayName('§dЭфирная амальгама')
    .texture('minecraft:item/glowstone_dust')
    .color(0, 0xC07BFF)
    .maxStackSize(64)
    .rarity('rare')

  event
    .create('aetherium_ingot')
    .displayName('§dСлиток Эфирия')
    .texture('minecraft:item/netherite_ingot')
    .color(0, 0xA855F7)
    .maxStackSize(64)
    .rarity('epic')
    .glow(true)

  // --------------------------------------------------------------------------
  // Сюжетные трофеи боссов (выпадают через LootJS)
  // --------------------------------------------------------------------------
  event
    .create('twilight_echo')
    .displayName('§2Сумеречное Эхо')
    .texture('minecraft:item/ender_eye')
    .color(0, 0x4ADE80)
    .maxStackSize(16)
    .rarity('rare')
    .glow(true)

  event
    .create('solar_essence')
    .displayName('§eСолнечная Эссенция Эфира')
    .texture('minecraft:item/blaze_powder')
    .color(0, 0xFACC15)
    .maxStackSize(16)
    .rarity('rare')
    .glow(true)

  event
    .create('ignis_ember')
    .displayName('§6Негасимый Уголь Игниса')
    .texture('minecraft:item/fire_charge')
    .color(0, 0xFB923C)
    .maxStackSize(16)
    .rarity('rare')
    .glow(true)

  event
    .create('abyssal_catalyst')
    .displayName('§3Глубинный Катализатор')
    .texture('minecraft:item/heart_of_the_sea')
    .color(0, 0x22D3EE)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('harbinger_core')
    .displayName('§cЯдро Предвестника')
    .texture('minecraft:item/nether_star')
    .color(0, 0xF43F5E)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('void_fragment')
    .displayName('§5Фрагмент Пустоты')
    .texture('minecraft:item/echo_shard')
    .color(0, 0x9333EA)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  // --------------------------------------------------------------------------
  // Четыре Печати Эфирокузни (рубежи Актов I-IV)
  // --------------------------------------------------------------------------
  event
    .create('seal_resonance')
    .displayName('§aПечать I: Резонатор Маны')
    .texture('minecraft:item/compass_00')
    .color(0, 0x34D399)
    .maxStackSize(16)
    .rarity('rare')
    .glow(true)

  event
    .create('seal_solar')
    .displayName('§6Печать II: Солнечное Ядро')
    .texture('minecraft:item/nether_star')
    .color(0, 0xFBBF24)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('seal_abyssal')
    .displayName('§3Печать III: Протокол Предвестника')
    .texture('minecraft:item/recovery_compass_00')
    .color(0, 0x06B6D4)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('seal_rift')
    .displayName('§5Печать IV: Матрица Разлома')
    .texture('minecraft:item/end_crystal')
    .color(0, 0xC026D3)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  // --------------------------------------------------------------------------
  // Финальный артефакт кампании (Акт V)
  // --------------------------------------------------------------------------
  event
    .create('aetherforge_heart')
    .displayName('§d✦ Сердце Эфирокузни ✦')
    .texture('minecraft:item/nether_star')
    .color(0, 0xE879F9)
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)
})
