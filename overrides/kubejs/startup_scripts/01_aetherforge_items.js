// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - 29 Custom Items with Author Pixel-Art Icons
// ============================================================================
// Все 29 предметов используют авторские 64x64 пиксель-арт иконки из
// kubejs/assets/kubejs/textures/item/<id>.png (подгружаются автоматически!).

StartupEvents.registry('item', event => {
  // Коммуникатор сюжета и диалогов (VNDialog)
  event
    .create('aetherphone')
    .displayName('§b✦ Эфирофон Архитекторов ✦')
    .texture('kubejs:item/aetherphone')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)

  // Промежуточные техномагические компоненты (для 200-300ч автоматизации)
  event
    .create('mana_infused_gear')
    .displayName('§bМана-шестерня Архитекторов')
    .texture('kubejs:item/mana_infused_gear')
    .maxStackSize(64)
    .rarity('uncommon')

  event
    .create('incomplete_chrono_core')
    .displayName('§7Незавершённое Хроно-ядро')
    .texture('kubejs:item/incomplete_chrono_core')
    .maxStackSize(16)
    .rarity('common')

  event
    .create('chrono_core')
    .displayName('§eХроно-ядро Архитекторов')
    .texture('kubejs:item/chrono_core')
    .maxStackSize(64)
    .rarity('rare')
    .glow(true)

  event
    .create('aetherium_blend')
    .displayName('§dЭфирная амальгама')
    .texture('kubejs:item/aetherium_blend')
    .maxStackSize(64)
    .rarity('rare')

  event
    .create('aetherium_ingot')
    .displayName('§dСлиток Эфирия')
    .texture('kubejs:item/aetherium_ingot')
    .maxStackSize(64)
    .rarity('epic')
    .glow(true)

  event
    .create('quantum_matrix')
    .displayName('§bКвантовая Матрица')
    .texture('kubejs:item/quantum_matrix')
    .maxStackSize(64)
    .rarity('epic')
    .glow(true)

  // Сюжетные улики и трофеи боссов (межпространственные ключи)
  event
    .create('expedition_crest')
    .displayName('§aЗнак Первопроходца')
    .texture('kubejs:item/expedition_crest')
    .maxStackSize(16)
    .rarity('rare')
    .glow(true)

  event
    .create('twilight_echo')
    .displayName('§2Сумеречное Эхо')
    .texture('kubejs:item/twilight_echo')
    .maxStackSize(16)
    .rarity('rare')
    .glow(true)

  event
    .create('solar_essence')
    .displayName('§eСолнечная Эссенция Эфира')
    .texture('kubejs:item/solar_essence')
    .maxStackSize(16)
    .rarity('rare')
    .glow(true)

  event
    .create('ignis_ember')
    .displayName('§6Негасимый Уголь Игниса')
    .texture('kubejs:item/ignis_ember')
    .maxStackSize(16)
    .rarity('rare')
    .glow(true)

  event
    .create('archivist_seal_proof')
    .displayName('§eУлика: Пломба Ордена Архитекторов')
    .texture('kubejs:item/archivist_seal_proof')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('abyssal_catalyst')
    .displayName('§3Глубинный Катализатор')
    .texture('kubejs:item/abyssal_catalyst')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('seed_datapad')
    .displayName('§cУлика: Диск «Проект Семя»')
    .texture('kubejs:item/seed_datapad')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('harbinger_core')
    .displayName('§cЯдро Предвестника')
    .texture('kubejs:item/harbinger_core')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('void_fragment')
    .displayName('§5Фрагмент Пустоты')
    .texture('kubejs:item/void_fragment')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  // Четыре Печати Актов I-IV (многоразовые каталитические ключи)
  event
    .create('seal_resonance')
    .displayName('§aПечать I: Резонатор Маны')
    .texture('kubejs:item/seal_resonance')
    .maxStackSize(16)
    .rarity('rare')
    .glow(true)

  event
    .create('seal_solar')
    .displayName('§6Печать II: Солнечное Ядро')
    .texture('kubejs:item/seal_solar')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('seal_abyssal')
    .displayName('§3Печать III: Протокол Предвестника')
    .texture('kubejs:item/seal_abyssal')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('seal_rift')
    .displayName('§5Печать IV: Матрица Разлома')
    .texture('kubejs:item/seal_rift')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  // Шесть Сфер Синтеза (Акт V — кульминация всех веток на 200-300ч)
  event
    .create('sphere_kinetics')
    .displayName('§6Сфера Синтеза: Кинетика')
    .texture('kubejs:item/sphere_kinetics')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('sphere_thermodynamics')
    .displayName('§cСфера Синтеза: Термодинамика')
    .texture('kubejs:item/sphere_thermodynamics')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('sphere_atom')
    .displayName('§aСфера Синтеза: Атом')
    .texture('kubejs:item/sphere_atom')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('sphere_data')
    .displayName('§bСфера Синтеза: Данные')
    .texture('kubejs:item/sphere_data')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('sphere_arcana')
    .displayName('§dСфера Синтеза: Аркана')
    .texture('kubejs:item/sphere_arcana')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('sphere_ancients')
    .displayName('§eСфера Синтеза: Древние Миры')
    .texture('kubejs:item/sphere_ancients')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  // Два Финальных Артефакта Концовок (Акт VI)
  event
    .create('aetherforge_heart')
    .displayName('§d✦ Сердце Эфирокузни (Завет Гармонии) ✦')
    .texture('kubejs:item/aetherforge_heart')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)

  event
    .create('singularity_crown')
    .displayName('§b✦ Корона Сингулярности (Порядок Машин) ✦')
    .texture('kubejs:item/singularity_crown')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)

  // Высший трофей 100% прохождения сборки (Глава 16: Зал Трофеев)
  event
    .create('eternal_architect_badge')
    .displayName('§6✦ Знак Вечного Архитектора (100%) ✦')
    .texture('kubejs:item/eternal_architect_badge')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)

  // Свиток сброса очков Древа Талантов (v2.1 Боевой Резонанс)
  event
    .create('talent_reset_scroll')
    .displayName('§d✦ Свиток Перековки Талантов ✦')
    .texture('kubejs:item/talent_reset_scroll')
    .maxStackSize(16)
    .rarity('rare')
    .glow(true)

  // ==========================================================================
  // v3.0.0 — ЭТАП 4: АКТ VII (ПРОТОКОЛ ОМЕГА) И АКТ VIII (ВЕЧНЫЕ АРХИТЕКТОРЫ)
  // ==========================================================================
  event
    .create('omega_shard')
    .displayName('§c✦ Осколок Протокола Омега ✦')
    .texture('kubejs:item/omega_shard')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('primordial_prism')
    .displayName('§3✦ Призма Шести Пещер ✦')
    .texture('kubejs:item/primordial_prism')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('hephaestus_emblem')
    .displayName('§6✦ Печать Кузницы Богов ✦')
    .texture('kubejs:item/hephaestus_emblem')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('cataclysm_sigil')
    .displayName('§4✦ Клеймо Пантеона Катаклизма ✦')
    .texture('kubejs:item/cataclysm_sigil')
    .maxStackSize(16)
    .rarity('epic')
    .glow(true)

  event
    .create('omega_codex_key')
    .displayName('§5✦ Ключ Нулевой Итерации (#0) ✦')
    .texture('kubejs:item/omega_codex_key')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)

  event
    .create('architect_worldseed')
    .displayName('§a✦ Семя Живого Мира (Завет Жизни) ✦')
    .texture('kubejs:item/architect_worldseed')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)

  event
    .create('astral_astrolabe')
    .displayName('§b✦ Астролябия Вечных Врат (Завет Странников) ✦')
    .texture('kubejs:item/astral_astrolabe')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)

  event
    .create('eternal_monolith')
    .displayName('§e✦ Монолит Вечных Архитекторов ✦')
    .texture('kubejs:item/eternal_monolith')
    .maxStackSize(1)
    .rarity('epic')
    .glow(true)
})
