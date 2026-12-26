// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - Custom Progression Items, Spheres & Relics
// ============================================================================

StartupEvents.registry('item', event => {
  // --------------------------------------------------------------------------
  // Коммуникатор сюжета и диалогов (VNDialog)
  // --------------------------------------------------------------------------
  event
    .create('aetherphone')
    .displayName('§b✦ Эфирофон Архитекторов ✦')
    .texture('minecraft:item/amethyst_shard')
    .color(0, 0x38BDF8)
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)

  // --------------------------------------------------------------------------
  // Промежуточные техномагические компоненты (для 200-300ч автоматизации)
  // --------------------------------------------------------------------------
  event
    .create('mana_infused_gear')
    .displayName('§bМана-шестерня Архитекторов')
    .texture('minecraft:item/clock_00')
    .color(0, 0x4FD1FF)
    .maxStackSize(64)
    .rarity('uncommon')

  event
    .create('incomplete_chrono_core')
    .displayName('§7Незавершённое Хроно-ядро')
    .texture('minecraft:item/clock_00')
    .color(0, 0x94A3B8)
    .maxStackSize(16)
    .rarity('common')

  event
    .create('chrono_core')
    .displayName('§eХроно-ядро Архитекторов')
    .texture('minecraft:item/clock_00')
    .color(0, 0xFBBF24)
    .maxStackSize(64)
    .rarity('rare')
    .glow(true)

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

  event
    .create('quantum_matrix')
    .displayName('§bКвантовая Матрица')
    .texture('minecraft:item/prismarine_crystals')
    .color(0, 0x67E8F9)
    .maxStackSize(64)
    .rarity('epic')
    .glow(true)

  // --------------------------------------------------------------------------
  // Сюжетные улики и трофеи боссов (межпространственные ключи)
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
    .create('archivist_seal_proof')
    .displayName('§eУлика: Пломба Ордена Архитекторов')
    .texture('minecraft:item/name_tag')
    .color(0, 0xFDE047)
    .maxStackSize(16)
    .rarity('epic')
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
    .create('seed_datapad')
    .displayName('§cУлика: Диск «Проект Семя»')
    .texture('minecraft:item/music_disc_5')
    .color(0, 0xF43F5E)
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
  // Четыре Печати Актов I-IV (многоразовые каталитические ключи)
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
  // Шесть Сфер Синтеза (Акт V — кульминация всех веток на 200-300ч)
  // --------------------------------------------------------------------------
  event
    .create('sphere_kinetics')
    .displayName('§6Сфера Синтеза: Кинетика')
    .texture('minecraft:item/magma_cream')
    .color(0, 0xF59E0B)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('sphere_thermodynamics')
    .displayName('§cСфера Синтеза: Термодинамика')
    .texture('minecraft:item/magma_cream')
    .color(0, 0xEF4444)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('sphere_atom')
    .displayName('§aСфера Синтеза: Атом')
    .texture('minecraft:item/magma_cream')
    .color(0, 0x22C55E)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('sphere_data')
    .displayName('§bСфера Синтеза: Данные')
    .texture('minecraft:item/magma_cream')
    .color(0, 0x38BDF8)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('sphere_arcana')
    .displayName('§dСфера Синтеза: Аркана')
    .texture('minecraft:item/magma_cream')
    .color(0, 0xD946EF)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('sphere_ancients')
    .displayName('§eСфера Синтеза: Древние Миры')
    .texture('minecraft:item/magma_cream')
    .color(0, 0xFDE047)
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  // --------------------------------------------------------------------------
  // Два Финальных Артефакта Концовок (Акт VI)
  // --------------------------------------------------------------------------
  event
    .create('aetherforge_heart')
    .displayName('§d✦ Сердце Эфирокузни (Завет Гармонии) ✦')
    .texture('minecraft:item/nether_star')
    .color(0, 0xE879F9)
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)

  event
    .create('singularity_crown')
    .displayName('§b✦ Корона Сингулярности (Порядок Машин) ✦')
    .texture('minecraft:item/golden_helmet')
    .color(0, 0x38BDF8)
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)
})
