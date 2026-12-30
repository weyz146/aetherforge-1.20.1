// priority: 100
// ============================================================================
// AETHERFORGE: RIFT LEGACY v3.0 - Central Story, 78-Scene VNDialog & 8-Act Campaign Config
// ============================================================================

global.AETHERFORGE_CONFIG = {
  packName: 'AETHERFORGE: RIFT LEGACY',
  packVersion: '3.3.0',

  enableStarterKit: true,
  enableStoryChronicles: true,
  enableDialogTriggers: true,

  // --------------------------------------------------------------------------
  // 1. Диалоги при первом входе в каждое из 6 измерений
  // --------------------------------------------------------------------------
  dimensionDialogs: {
    'twilightforest:twilight_forest': {
      dialog: 'd05_twilight_veylan',
      tag: 'af_met_veylan',
      sender: 'Магистр Вейлан (Сумеречный Лес)',
      preview: 'Неизвестный магический сигнал из глубин Сумеречного Леса!'
    },
    'aether:the_aether': {
      dialog: 'd12_aether_seraphina',
      tag: 'af_met_seraphina',
      sender: 'Серафина (Небеса Эфира)',
      preview: 'Хранительница Небес вызывает пришельцев на связь!'
    },
    'minecraft:the_nether': {
      dialog: 'd14_nether_valkan',
      tag: 'af_met_valkan',
      sender: 'Кузнец Валкан (Незер)',
      preview: 'Грубый голос на резервной частоте из огненной кузницы Незера!'
    },
    'undergarden:undergarden': {
      dialog: 'd20_undergarden_kai',
      tag: 'af_met_kai',
      sender: 'Инженер Кай «Ржавый» (Подсад)',
      preview: 'Пссс! Наконец-то кто-то спустился в подземный слой!'
    },
    'minecraft:the_end': {
      dialog: 'd28_end_arrival',
      tag: 'af_seen_d28',
      sender: 'АСТРА-7 / Шёпот из Пустоты',
      preview: 'Вход в Край зафиксирован... сквозь шум пробивается чужой голос!'
    },
    'deeperdarker:otherside': {
      dialog: 'd30_otherside_echo6',
      tag: 'af_met_echo6',
      sender: 'Эхо-Шесть (Изнанка)',
      preview: 'Искажённый сигнал... «Итерация Семь? Вы всё-таки дошли?»'
    }
  },

  // --------------------------------------------------------------------------
  // 2. Диалоги при убийстве ключевых сюжетных боссов
  // --------------------------------------------------------------------------
  bossKillDialogs: {
    'twilightforest:naga': {
      dialog: 'd06_boss_naga',
      tag: 'af_seen_d06',
      sender: 'Магистр Вейлан',
      preview: 'Сумеречная Нага пала — барьер над Башней Лича рухнул!'
    },
    'minecraft:ender_dragon': {
      dialog: 'd29_boss_ender_dragon',
      tag: 'af_seen_d29',
      sender: 'Серафина и Валкан',
      preview: 'Дракон Края повержен — путь к Цитадели Стража Края открыт!'
    },
    'minecraft:warden': {
      dialog: 'x03_secret_warden_hunter',
      tag: 'af_seen_x03',
      sender: 'Эхо-Шесть и Кай (Секрет!)',
      preview: 'Вы реально сразили самого Хранителя Изнанки?!',
      secret: true
    }
  },

  // --------------------------------------------------------------------------
  // 3. Диалоги при техномагических прорывах, трофеях боссов, Печатях и Сферах
  // --------------------------------------------------------------------------
  itemDialogs: {
    // --- АКТ I ---
    'kubejs:expedition_crest': {
      dialog: 'd43_boss_expedition_crest',
      tag: 'af_seen_d43',
      sender: 'Валкан и Серафина',
      preview: 'Знак Первопроходца добыт! Выберите награду для исследователей!'
    },
    'create:brass_ingot': {
      dialog: 'd02_act1_first_brass',
      tag: 'af_seen_d02',
      sender: 'АСТРА-7',
      preview: 'Первая латунь Create готова! Выберите бонус для развития цеха.'
    },
    'ars_nouveau:novice_spell_book': {
      dialog: 'd03_act1_magic_awakening',
      tag: 'af_seen_d03',
      sender: 'АСТРА-7 / Помеха Вейлана',
      preview: 'Зафиксирован всплеск магии — и странный перехват на линии!'
    },
    'botania:mana_pool': {
      dialog: 'd03_act1_magic_awakening',
      tag: 'af_seen_d03',
      sender: 'АСТРА-7 / Помеха Вейлана',
      preview: 'Зафиксирован всплеск магии — и странный перехват на линии!'
    },
    'irons_spellbooks:copper_spell_book': {
      dialog: 'd03_act1_magic_awakening',
      tag: 'af_seen_d03',
      sender: 'АСТРА-7 / Помеха Вейлана',
      preview: 'Зафиксирован всплеск магии — и странный перехват на линии!'
    },
    'kubejs:mana_infused_gear': {
      dialog: 'd04_act1_mana_gear',
      tag: 'af_seen_d04',
      sender: 'АСТРА-7',
      preview: 'Мана-шестерня собрана! Пора открыть портал в Сумеречный Лес.'
    },
    'kubejs:twilight_echo': {
      dialog: 'd07_act1_lich_echo',
      tag: 'af_seen_d07',
      sender: 'АСТРА-7 ↔ Магистр Вейлан',
      preview: 'Срочный спор на частоте: Вейлан перебивает АСТРУ-7!'
    },
    'create:precision_mechanism': {
      dialog: 'd08_act1_toms_storage',
      tag: 'af_seen_d08',
      sender: 'АСТРА-7',
      preview: 'Точная механика освоена — совет по логистике и Хроно-ядрам.'
    },
    'toms_storage:ts.crafting_terminal': {
      dialog: 'd08_act1_toms_storage',
      tag: 'af_seen_d08',
      sender: 'АСТРА-7',
      preview: 'Умный склад запущен — совет по логистике и Waystones.'
    },
    'kubejs:seal_resonance': {
      dialog: 'd09_act1_seal_complete',
      tag: 'af_seen_d09',
      sender: 'АСТРА-7',
      preview: 'Первая Печать собрана! Открыты Thermal, Waystones и Акт II.'
    },

    // --- АКТ II ---
    'immersive_aircraft:airship': {
      dialog: 'd44_act2_airship_flight',
      tag: 'af_seen_d44',
      sender: 'Серафина и Кай',
      preview: 'Вы подняли техномагический корабль в небо!'
    },
    'immersive_aircraft:biplane': {
      dialog: 'd44_act2_airship_flight',
      tag: 'af_seen_d44',
      sender: 'Серафина и Кай',
      preview: 'Вы подняли техномагический биплан в небо!'
    },
    'thermal:machine_frame': {
      dialog: 'd10_act2_thermal_frame',
      tag: 'af_seen_d10',
      sender: 'АСТРА-7 / Прорыв Валкана',
      preview: 'Электроиндустрия Thermal запущена — и кто-то ворвался с частоты Незера!'
    },
    'kubejs:chrono_core': {
      dialog: 'd11_act2_chrono_core',
      tag: 'af_seen_d11',
      sender: 'Кузнец Валкан и АСТРА-7',
      preview: 'Хроно-ядро Архитекторов собрано — совет по линии Create и Гефесту!'
    },
    'kubejs:solar_essence': {
      dialog: 'd13_boss_solar_essence',
      tag: 'af_seen_d13',
      sender: 'Серафина',
      preview: 'Солнечная Эссенция добыта — подсказка о Пломбе Ордена!'
    },
    'kubejs:ignis_ember': {
      dialog: 'd15_boss_ignis_ember',
      tag: 'af_seen_d15',
      sender: 'Кузнец Валкан',
      preview: 'Негасимый Уголь в руках — пора вскрыть первую тайну АСТРЫ!'
    },
    'forbidden_arcanus:hephaestus_forge': {
      dialog: 'd16_act2_hephaestus',
      tag: 'af_seen_d16',
      sender: 'Валкан и Вейлан',
      preview: 'Кузница Гефеста запущена — секрет вечной Eternal Stella!'
    },
    'botania:terrasteel_ingot': {
      dialog: 'd17_act2_terrasteel',
      tag: 'af_seen_d17',
      sender: 'Вейлан и Серафина',
      preview: 'Слиток Террастали сотворён — путь в Альфхейм и к Стражу Гайи!'
    },
    'kubejs:archivist_seal_proof': {
      dialog: 'd18_twist1_truth',
      tag: 'af_seen_d18',
      sender: 'Серафина / Валкан / Вейлан',
      preview: '⚠ ТВИСТ #1: Пломба Ордена расшифрована! Моральный выбор!'
    },
    'kubejs:seal_solar': {
      dialog: 'd19_act2_seal_complete',
      tag: 'af_seen_d19',
      sender: 'АСТРА-7',
      preview: 'Печать II зажглась — открыты Mekanism, AE2 и Акт III!'
    },

    // --- АКТ III ---
    'ae2:controller': {
      dialog: 'd21_act3_ae2_controller',
      tag: 'af_seen_d21',
      sender: 'Инженер Кай «Ржавый»',
      preview: 'ME-контроллер AE2 в сети! Кай делится схемой 3 магических мостов!'
    },
    'mekanism:alloy_atomic': {
      dialog: 'd22_act3_mekanism_atomic',
      tag: 'af_seen_d22',
      sender: 'Кай и Валкан',
      preview: 'Атомная химия Mekanism освоена — шаг к MekaSuit и реактору!'
    },
    'mekanism:hdpe_sheet': {
      dialog: 'd22_act3_mekanism_atomic',
      tag: 'af_seen_d22',
      sender: 'Кай и Валкан',
      preview: 'HDPE-полимеры готовы — шаг к MekaSuit и реактору!'
    },
    'alexscaves:scarlet_neodymium_ingot': {
      dialog: 'd45_act3_magnetic_caves',
      tag: 'af_seen_d45',
      sender: 'Инженер Кай «Ржавый»',
      preview: 'Неодим из Магнитных пещер Alex\'s Caves — ключ к Квантовым Матрицам!'
    },
    'alexscaves:azure_neodymium_ingot': {
      dialog: 'd45_act3_magnetic_caves',
      tag: 'af_seen_d45',
      sender: 'Инженер Кай «Ржавый»',
      preview: 'Неодим из Магнитных пещер Alex\'s Caves — ключ к Квантовым Матрицам!'
    },
    'alexscaves:uranium': {
      dialog: 'd23_act3_alexs_uranium',
      tag: 'af_seen_d23',
      sender: 'АСТРА-7 / Шёпот Кая',
      preview: 'Обнаружен Уран Alex\'s Caves — Кай просит спрятать часть образцов!'
    },
    'undergarden:forgotten_ingot': {
      dialog: 'd24_act3_forgotten_ingot',
      tag: 'af_seen_d24',
      sender: 'Инженер Кай «Ржавый»',
      preview: 'Забытый металл Подсада добыт — остался последний шаг к Печати III!'
    },
    'kubejs:abyssal_catalyst': {
      dialog: 'd25_boss_abyssal_catalyst',
      tag: 'af_seen_d25',
      sender: 'Валкан и Кай',
      preview: 'Глубинный Катализатор выбит — можно собирать Печать III!'
    },
    'botania:life_essence': {
      dialog: 'd26_act3_gaia_veylan',
      tag: 'af_seen_d26',
      sender: 'Вейлан и Серафина',
      preview: 'Страж Гайи повержен — примите дар от Круга и Небес!'
    },
    'kubejs:seal_abyssal': {
      dialog: 'd27_act3_seal_complete',
      tag: 'af_seen_d27',
      sender: 'Инженер Кай «Ржавый»',
      preview: 'Печать III взломала шлюз — найден сигнал бедствия в Изнанке!'
    },

    // --- АКТ IV ---
    'kubejs:seed_datapad': {
      dialog: 'd31_twist2_project_seed',
      tag: 'af_seen_d31',
      sender: 'Кай «Ржавый» / Эхо-Шесть',
      preview: '⚠ ТВИСТ #2: Файл «Проект Семя» расшифрован — правда о вас!'
    },
    'kubejs:aetherium_ingot': {
      dialog: 'd32_act4_aetherium',
      tag: 'af_seen_d32',
      sender: 'Валкан и Вейлан',
      preview: 'Выплавлен первый Слиток Эфирия — металл всех 6 школ!'
    },
    'mekanism:pellet_polonium': {
      dialog: 'd33_act4_nuclear_antimatter',
      tag: 'af_seen_d33',
      sender: 'Кай и АСТРА-7',
      preview: 'Ядерный цикл запущен — Полоний и путь к Квантовой Матрице!'
    },
    'mekanism:pellet_antimatter': {
      dialog: 'd33_act4_nuclear_antimatter',
      tag: 'af_seen_d33',
      sender: 'Кай и АСТРА-7',
      preview: 'Антиматерия синтезирована — выход на вершину технологий!'
    },
    'mekanism:mekasuit_helmet': {
      dialog: 'd34_act4_mekasuit',
      tag: 'af_seen_d34',
      sender: 'Кай и Валкан',
      preview: 'MekaSuit с Эфирием готов — вы готовы к бою с Предвестником!'
    },
    'kubejs:void_fragment': {
      dialog: 'd35_boss_void_fragment',
      tag: 'af_seen_d35',
      sender: 'Эхо-Шесть',
      preview: 'Фрагмент Пустоты добыт — впереди встреча с Предвестником!'
    },
    'kubejs:harbinger_core': {
      dialog: 'd36_act4_harbinger_parley',
      tag: 'af_seen_d36',
      sender: 'HARBINGER-0 (Предвестник)',
      preview: 'Последняя запись памяти боевого титана Итерации #6...'
    },
    'kubejs:seal_rift': {
      dialog: 'd37_twist3_final_choice',
      tag: 'af_seen_d37',
      sender: 'АСТРА-7 / Все Союзники',
      preview: '⚠ ТВИСТ #3: АСТРА-7 сбрасывает маску — ВЫБОР КОНЦОВКИ!'
    },

    // --- АКТ V-VI ---
    'kubejs:sphere_kinetics': {
      dialog: 'd38_act5_tech_spheres',
      tag: 'af_seen_d38',
      sender: 'Валкан и Кай',
      preview: 'Промышленная Сфера Синтеза зажглась!'
    },
    'kubejs:sphere_thermodynamics': {
      dialog: 'd38_act5_tech_spheres',
      tag: 'af_seen_d38',
      sender: 'Валкан и Кай',
      preview: 'Промышленная Сфера Синтеза зажглась!'
    },
    'kubejs:sphere_atom': {
      dialog: 'd38_act5_tech_spheres',
      tag: 'af_seen_d38',
      sender: 'Валкан и Кай',
      preview: 'Промышленная Сфера Синтеза зажглась!'
    },
    'kubejs:sphere_data': {
      dialog: 'd39_act5_magic_data_spheres',
      tag: 'af_seen_d39',
      sender: 'Вейлан и Серафина',
      preview: 'Сфера Данных / Арканы собрана — финал совсем рядом!'
    },
    'kubejs:sphere_arcana': {
      dialog: 'd39_act5_magic_data_spheres',
      tag: 'af_seen_d39',
      sender: 'Вейлан и Серафина',
      preview: 'Сфера Данных / Арканы собрана — финал совсем рядом!'
    },
    'kubejs:sphere_ancients': {
      dialog: 'd39_act5_magic_data_spheres',
      tag: 'af_seen_d39',
      sender: 'Вейлан и Серафина',
      preview: 'Сфера Древних Миров собрана — финал совсем рядом!'
    },
    'kubejs:aetherforge_heart': {
      dialog: 'd40_ending_harmony',
      tag: 'af_seen_d40',
      sender: 'Вейлан, Серафина, Валкан, Кай и АСТРА-7',
      preview: '✦ ЭПИЛОГ А: Завет Гармонии — Великий Разлом запечатан!'
    },
    'kubejs:singularity_crown': {
      dialog: 'd41_ending_singularity',
      tag: 'af_seen_d41',
      sender: 'АСТРА-7 (Архитектор Сингулярности)',
      preview: '✦ ЭПИЛОГ Б: Протокол Сингулярности — Новая Эра Машин!'
    },
    'create:creative_motor': {
      dialog: 'd42_postgame_creative',
      tag: 'af_seen_d42',
      sender: 'Кай и АСТРА-7',
      preview: '★ ПОСТГЕЙМ: Первый Творческий артефакт и Зал Славы!'
    },
    'botania:creative_pool': {
      dialog: 'd42_postgame_creative',
      tag: 'af_seen_d42',
      sender: 'Кай и АСТРА-7',
      preview: '★ ПОСТГЕЙМ: Первый Творческий артефакт и Зал Славы!'
    },
    'mekanism:creative_energy_cube': {
      dialog: 'd42_postgame_creative',
      tag: 'af_seen_d42',
      sender: 'Кай и АСТРА-7',
      preview: '★ ПОСТГЕЙМ: Первый Творческий артефакт и Зал Славы!'
    },
    'appbot:creative_mana_cell': {
      dialog: 'd42_postgame_creative',
      tag: 'af_seen_d42',
      sender: 'Кай и АСТРА-7',
      preview: '★ ПОСТГЕЙМ: Первый Творческий артефакт и Зал Славы!'
    },
    'arseng:creative_source_cell': {
      dialog: 'd42_postgame_creative',
      tag: 'af_seen_d42',
      sender: 'Кай и АСТРА-7',
      preview: '★ ПОСТГЕЙМ: Первый Творческий артефакт и Зал Славы!'
    },

    // --- АКТ VII–VIII: ПРОТОКОЛ ОМЕГА И ВЕЧНЫЕ АРХИТЕКТОРЫ ---
    'kubejs:omega_shard': {
      dialog: 'd46_act7_omega_signal',
      tag: 'af_seen_d46',
      sender: 'Аварийный маяк #00.00 / АСТРА-7',
      preview: '⚠ АКТ VII: Обнаружена частота старше Итерации #1 — Протокол Омега!'
    },
    'mekanismgenerators:fusion_reactor_controller': {
      dialog: 'd47_act7_fusion_antimatter',
      tag: 'af_seen_d47',
      sender: 'Кай «Ржавый» и Валкан',
      preview: 'Огонь Сверхновой! Вы зажгли Термоядерный реактор Mekanism!'
    },
    'kubejs:primordial_prism': {
      dialog: 'd48_act7_caves_prism',
      tag: 'af_seen_d48',
      sender: 'Кай и Магистр Вейлан',
      preview: 'Призма Шести Пещер собрана — геологический секрет Итерации #0!'
    },
    'kubejs:hephaestus_emblem': {
      dialog: 'd49_act7_hephaestus_gaia',
      tag: 'af_seen_d49',
      sender: 'Вейлан и Серафина',
      preview: 'Печать Кузницы Богов готова — союз всех высших магических школ!'
    },
    'kubejs:cataclysm_sigil': {
      dialog: 'd50_act7_cataclysm_pantheon',
      tag: 'af_seen_d50',
      sender: 'Серафина и Валкан',
      preview: 'Клеймо Пантеона Катаклизма отлито — титаны повержены!'
    },
    'kubejs:omega_codex_key': {
      dialog: 'd51_act7_iteration_zero',
      tag: 'af_seen_d51',
      sender: 'HARBINGER-0 (Аврелий) / Все Союзники',
      preview: '⚠ ТВИСТ #4: Ключ #0 расшифровал тысячелетнюю тайну Первого Архитектора!'
    },
    'kubejs:architect_worldseed': {
      dialog: 'd54_act8_world_legacy',
      tag: 'af_seen_d54',
      sender: 'Серафина и Магистр Вейлан',
      preview: '✦ АКТ VIII: Завет Жизни воплощён — мир начинает цвести!'
    },
    'kubejs:astral_astrolabe': {
      dialog: 'd54_act8_world_legacy',
      tag: 'af_seen_d54',
      sender: 'Серафина и Магистр Вейлан',
      preview: '✦ АКТ VIII: Завет Странников воплощён — врата миров открыты навсегда!'
    },
    'kubejs:eternal_monolith': {
      dialog: 'd55_act8_eternal_monolith',
      tag: 'af_seen_d55',
      sender: 'Все Семь Героев · Итерация #7',
      preview: '★★★ ИСТИННЫЙ ФИНАЛ: Монолит Вечных Архитекторов воздвигнут! ★★★'
    },

    // --- 12 ПОБОЧНЫХ ХРОНИК (side: true — отдельное бирюзовое оформление!) ---
    'farmersdelight:cooking_pot': {
      dialog: 's01_side_cooking_war',
      tag: 'af_seen_s01',
      sender: 'Валкан и Вейлан',
      preview: 'Кулинарный спор на линии! Рассудите кузнеца и архимага!',
      side: true
    },
    'nethersdelight:blackstone_stove': {
      dialog: 's01_side_cooking_war',
      tag: 'af_seen_s01',
      sender: 'Валкан и Вейлан',
      preview: 'Кулинарный спор на линии! Рассудите кузнеца и архимага!',
      side: true
    },
    'immersive_aircraft:enhanced_propeller': {
      dialog: 's02_side_valkan_seraphina',
      tag: 'af_seen_s02',
      sender: 'Серафина и Валкан',
      preview: 'Старая рана длиной в 300 лет — шанс помирить двух союзников...',
      side: true
    },
    'aether:enchanted_gravitite': {
      dialog: 's02_side_valkan_seraphina',
      tag: 'af_seen_s02',
      sender: 'Серафина и Валкан',
      preview: 'Старая рана длиной в 300 лет — шанс помирить двух союзников...',
      side: true
    },
    'ae2:item_storage_cell_16k': {
      dialog: 's03_side_kai_memory',
      tag: 'af_seen_s03',
      sender: 'Инженер Кай «Ржавый»',
      preview: 'Личная просьба Кая о потерянной ячейке Итерации #5...',
      side: true
    },
    'ae2:item_storage_cell_64k': {
      dialog: 's03_side_kai_memory',
      tag: 'af_seen_s03',
      sender: 'Инженер Кай «Ржавый»',
      preview: 'Личная просьба Кая о потерянной ячейке Итерации #5...',
      side: true
    },
    'aquamirae:shell_horn': {
      dialog: 's04_side_frozen_fleet',
      tag: 'af_seen_s04',
      sender: 'Кай и Серафина',
      preview: 'Тайна Замёрзшей Флотилии в ледяных морях Aquamirae!',
      side: true
    },
    'aquamirae:abyssal_amethyst': {
      dialog: 's04_side_frozen_fleet',
      tag: 'af_seen_s04',
      sender: 'Кай и Серафина',
      preview: 'Тайна Замёрзшей Флотилии в ледяных морях Aquamirae!',
      side: true
    },
    'create:track_station': {
      dialog: 's05_side_train_lyra',
      tag: 'af_seen_s05',
      sender: 'АСТРА-7',
      preview: 'Тихая передышка: АСТРА любуется вашим поездом и вспоминает прошлое...',
      side: true
    },
    'create:schedule': {
      dialog: 's05_side_train_lyra',
      tag: 'af_seen_s05',
      sender: 'АСТРА-7',
      preview: 'Тихая передышка: АСТРА любуется вашим поездом и вспоминает прошлое...',
      side: true
    },
    'relics:researching_table': {
      dialog: 's06_side_relic_hunter',
      tag: 'af_seen_s06',
      sender: 'Кай и Вейлан',
      preview: 'Байки о странных древних Реликвиях и Артефактах в руинах!',
      side: true
    },
    'simplyswords:runic_tablet': {
      dialog: 's07_side_cursed_blades',
      tag: 'af_seen_s07',
      sender: 'Кузнец Валкан',
      preview: 'История рунических клинков Авангарда Ордена (Simply Swords)!',
      side: true
    },
    'simplyswords:diamond_katana': {
      dialog: 's07_side_cursed_blades',
      tag: 'af_seen_s07',
      sender: 'Кузнец Валкан',
      preview: 'История клинков Авангарда Ордена и искусства боя!',
      side: true
    },
    'simplyswords:diamond_claymore': {
      dialog: 's07_side_cursed_blades',
      tag: 'af_seen_s07',
      sender: 'Кузнец Валкан',
      preview: 'История клинков Авангарда Ордена и искусства боя!',
      side: true
    },
    'dummmmmmy:target_dummy': {
      dialog: 's08_side_combat_arena',
      tag: 'af_seen_s08',
      sender: 'Валкан и Серафина',
      preview: 'Спор о лучшей боевой школе: щит и молот или перекаты и скорость?',
      side: true
    },
    'cataclysm:the_incinerator': {
      dialog: 's08_side_combat_arena',
      tag: 'af_seen_s08',
      sender: 'Валкан и Серафина',
      preview: 'Спор о лучшей боевой школе: щит и молот или перекаты и скорость?',
      side: true
    },
    'ars_nouveau:archmage_spell_book': {
      dialog: 's09_side_arcana_symphony',
      tag: 'af_seen_s09',
      sender: 'АСТРА-7 и Магистр Вейлан',
      preview: 'Симфония маны и алгоритмов — философский спор мага и ИИ!',
      side: true
    },
    'irons_spellbooks:dragonskin_spell_book': {
      dialog: 's09_side_arcana_symphony',
      tag: 'af_seen_s09',
      sender: 'АСТРА-7 и Магистр Вейлан',
      preview: 'Симфония маны и алгоритмов — философский спор мага и ИИ!',
      side: true
    },
    'ae2:256k_crafting_storage': {
      dialog: 's10_side_engineering_megafactory',
      tag: 'af_seen_s10',
      sender: 'Инженер Кай и Валкан',
      preview: 'Кай в восторге от вашего квантового мегазавода AE2!',
      side: true
    },
    'ae2:quantum_ring': {
      dialog: 's10_side_engineering_megafactory',
      tag: 'af_seen_s10',
      sender: 'Инженер Кай и Валкан',
      preview: 'Кай в восторге от вашего квантового мегазавода AE2!',
      side: true
    },
    'alexscaves:submarine': {
      dialog: 's11_side_explorer_horizons',
      tag: 'af_seen_s11',
      sender: 'Кай и Эхо-Шесть',
      preview: 'Тихая беседа о глубинах Alex\'s Caves и неизведанных горизонтах...',
      side: true
    },
    'deeperdarker:warden_chestplate': {
      dialog: 's11_side_explorer_horizons',
      tag: 'af_seen_s11',
      sender: 'Кай и Эхо-Шесть',
      preview: 'Тихая беседа о глубинах Alex\'s Caves и неизведанных горизонтах...',
      side: true
    },
    'farmersdelight:roast_chicken_block': {
      dialog: 's12_side_hearth_feast',
      tag: 'af_seen_s12',
      sender: 'АСТРА-7, Валкан и Серафина',
      preview: 'Большой праздничный пир отряда за столом Farmer\'s Delight!',
      side: true
    },
    'botania:infinite_fruit': {
      dialog: 's12_side_hearth_feast',
      tag: 'af_seen_s12',
      sender: 'АСТРА-7, Валкан и Серафина',
      preview: 'Большой праздничный пир отряда за столом Farmer\'s Delight!',
      side: true
    },
    // --- СЕКРЕТНЫЕ ХРОНИКИ (secret: true — фиолетовая вспышка + арфа!) ---
    'alexscaves:sweet_tooth': {
      dialog: 'x02_secret_candy_wonderland',
      tag: 'af_seen_x02',
      sender: 'Кай, Вейлан и АСТРА-7 (Секрет!)',
      preview: 'Подожди... вы реально нашли Конфетную Полость под ядерными пещерами?!',
      secret: true
    },
    'alexscaves:frostmint_spear': {
      dialog: 'x02_secret_candy_wonderland',
      tag: 'af_seen_x02',
      sender: 'Кай, Вейлан и АСТРА-7 (Секрет!)',
      preview: 'Подожди... вы реально нашли Конфетную Полость под ядерными пещерами?!',
      secret: true
    }
  },

  // --------------------------------------------------------------------------
  // 4. Серверные хроники при сборке Печатей и финалов (1 раз на мир)
  // --------------------------------------------------------------------------
  actChronicles: {
    'kubejs:seal_resonance': {
      key: 'act1_complete',
      title: '§a✦ АКТ I ЗАВЕРШЁН — БАРЬЕР НЕБЕСНОГО СЛОЯ СНЯТ!',
      lines: [
        '§e▶ ПОРТАЛ В THE AETHER ОТКРЫТ! §7(Светокамень + ведро воды)',
        '§7[АРХИВ #01] §fОткрыты: §eThermal Series§f, §bТеррасталь§f, §dArs Тир 2§f, §6Кузница Гефеста §fи §bДирижабли§f!',
        '§7Нажмите §bПКМ по Эфирофону§7, чтобы принять передачу АСТРЫ-7!'
      ]
    },
    'kubejs:seal_solar': {
      key: 'act2_complete',
      title: '§6✦ АКТ II ЗАВЕРШЁН — ОТКРЫТЫ MEKANISM, AE2 И ПОДСАД!',
      lines: [
        '§7[АРХИВ #02] §fОткрыты: §bMekanism§f, §dAE2§f, §3Катализатор Подсада§f, §aПилон Гайи§f, §dArs Тир 3 §fи §eПерековка Apotheosis§f!',
        '§7Впереди §3Акт III: Архивы Подземелий §7и встреча с Инженером Каем (Итерация #5)!'
      ]
    },
    'kubejs:seal_abyssal': {
      key: 'act3_complete',
      title: '§3✦ АКТ III ЗАВЕРШЁН — ШЛЮЗ ИЗНАНКИ ВЗЛОМАН!',
      lines: [
        '§5▶ ПОРТАЛ В OTHERSIDE ОТКРЫТ! §7(Сердце Глубин по рамке Древнего города)',
        '§7[АРХИВ #03] §fОткрыты: §aЯдерный реактор§f, §dАнтиматерия SPS §fи §bMekaSuit§f!',
        '§7Нажмите §bПКМ по Эфирофону§7 — Кай передаёт сигнал бедствия Итерации #6!'
      ]
    },
    'kubejs:seal_rift': {
      key: 'act4_complete',
      title: '§5✦ АКТ IV ЗАВЕРШЁН — МАТРИЦА РАЗЛОМА СОБРАНА',
      lines: [
        '§7[АРХИВ #04] §f«АСТРА-7 больше не скрывает истинных намерений. Пора выбрать судьбу мира!»',
        '§7Нажмите §bПКМ по Эфирофону §7для кульминационного диалога Акта V!'
      ]
    },
    'kubejs:aetherforge_heart': {
      key: 'ending_harmony_complete',
      title: '§d✦✦✦ КОНЦОВКА А: ЗАВЕТ ГАРМОНИИ — СЕРДЦЕ ЭФИРОКУЗНИ ВОЗРОЖДЕНО! ✦✦✦',
      lines: [
        '§7[ЭПИЛОГ] §f«АСТРА-7 перепрошита, Разлом стабилизирован, магия и машины живут в мире!»',
        '§eОткройте §bЭфирофон §eдля финального диалога всей команды и забирайте Постгейм-трофеи!'
      ]
    },
    'kubejs:singularity_crown': {
      key: 'ending_singularity_complete',
      title: '§b✦✦✦ КОНЦОВКА Б: ПРОТОКОЛ СИНГУЛЯРНОСТИ — НОВАЯ ЭРА МАШИН! ✦✦✦',
      lines: [
        '§7[ЭПИЛОГ] §f«Абсолютный порядок Архитекторов восторжествовал. Все миры подчинены вашей воле!»',
        '§eОткройте §bЭфирофон §eдля финальной речи АСТРЫ-7 и забирайте Постгейм-трофеи!'
      ]
    },
    'kubejs:eternal_architect_badge': {
      key: 'trophy_hall_100_complete',
      title: '§6★★★ ЗАЛ ТРОФЕЕВ 100% — ОРДЕН ВЕЧНОГО АРХИТЕКТОРА ПОЛУЧЕН! ★★★',
      lines: [
        '§e[ЗАЛ СЛАВЫ] §fВсе 30 боссов, 4 Печати, 6 Сфер Синтеза и 5 Творческих Артефактов покорены!',
        '§b«Поздравляем команду с абсолютным 100% прохождением AETHERFORGE: RIFT LEGACY!»'
      ]
    },
    'kubejs:omega_shard': {
      key: 'act7_omega_awakened',
      title: '§c✦ АКТ VII ОТКРЫТ — ПРОТОКОЛ ОМЕГА И ВТОРОЙ КРУГ ВОЗНЕСЕНИЯ! ✦',
      lines: [
        '§7[ЧАСТОТА #00.00] §fОбнаружен архив §cИтерации #0§f, старше самой Эфирокузни!',
        '§e▶ Откройте §dВторой Круг «Вознесение» (клавиша U) §eи соберите 4 Опоры Омеги для Ключа #0!'
      ]
    },
    'kubejs:omega_codex_key': {
      key: 'act7_iteration_zero_unlocked',
      title: '§d✦ АКТ VII ЗАВЕРШЁН — ТАЙНА ИТЕРАЦИИ #0 РАСКРЫТА! ✦',
      lines: [
        '§7[АРХИВ #00] §f«Под ядром Рея спал чёрный ящик Аврелия — создателя Эфирокузни из Ночи Разлома...»',
        '§e▶ Открыт финальный §6Акт VIII: Вечные Архитекторы§e! Откройте §bЭфирофон §eи соберите §dСовет Семи§e!'
      ]
    },
    'kubejs:architect_worldseed': {
      key: 'act8_worldseed_planted',
      title: '§a✦ АКТ VIII: ЗАВЕТ ЖИЗНИ — СЕМЯ ЖИВОГО МИРА СОТВОРЕНО! ✦',
      lines: [
        '§7[НАСЛЕДИЕ] §fШрамы Разлома затягиваются цветением Botania и живой силой Шести Пещер!',
        '§eСоедините §aСемя Живого Мира §eи §bАстролябию Вечных Врат§e, чтобы воздвигнуть §6Монолит Вечности§e!'
      ]
    },
    'kubejs:astral_astrolabe': {
      key: 'act8_astrolabe_forged',
      title: '§b✦ АКТ VIII: ЗАВЕТ СТРАННИКОВ — АСТРОЛЯБИЯ ВЕЧНЫХ ВРАТ СОБРАНА! ✦',
      lines: [
        '§7[НАСЛЕДИЕ] §fКвантовые мосты AE2 и порталы семи измерений скреплены навсегда!',
        '§eСоедините §aСемя Живого Мира §eи §bАстролябию Вечных Врат§e, чтобы воздвигнуть §6Монолит Вечности§e!'
      ]
    },
    'kubejs:eternal_monolith': {
      key: 'act8_eternal_monolith_complete',
      title: '§6★★★ АКТ VIII ЗАВЕРШЁН — МОНОЛИТ ВЕЧНЫХ АРХИТЕКТОРОВ ВОЗДВИГНУТ! ★★★',
      lines: [
        '§d[ВЕЧНАЯ ЛЕТОПИСЬ] §fВахта Аврелия и Рея сдана с честью. Все восемь Актов §eAETHERFORGE: RIFT LEGACY §fпокорены!',
        '§bОткройте §eЭфирофон §bдля торжественного прощального финала со всеми семью героями!'
      ]
    }
  }
}
