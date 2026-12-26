// priority: 100
// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - Central Story, Dialogue & Campaign Config
// ============================================================================

global.AETHERFORGE_CONFIG = {
  packName: 'AETHERFORGE: RIFT LEGACY',
  packVersion: '2.0.0',

  enableStarterKit: true,
  enableStoryChronicles: true,
  enableDialogTriggers: true,

  // Привязка сюжетных диалогов VNDialog к получению ключевых предметов
  itemDialogs: {
    'kubejs:twilight_echo': {
      dialog: 'd03_act1_lich_echo',
      tag: 'af_seen_d03',
      sender: 'АСТРА-7 / Магистр Вейлан',
      preview: 'Срочный спор на частоте: Вейлан перебивает АСТРУ-7!'
    },
    'kubejs:seal_resonance': {
      dialog: 'd04_act1_seal_complete',
      tag: 'af_seen_d04',
      sender: 'АСТРА-7',
      preview: 'Первая Печать собрана! Открыты чертежи Thermal и путь к Небесам.'
    },
    'kubejs:archivist_seal_proof': {
      dialog: 'd07_twist1_truth',
      tag: 'af_seen_d07',
      sender: 'Серафина / Валкан / Вейлан',
      preview: '⚠ ТВИСТ #1: Пломба Ордена расшифрована! Правда о Хранителях!'
    },
    'kubejs:seal_solar': {
      dialog: 'd08_act2_seal_complete',
      tag: 'af_seen_d08',
      sender: 'АСТРА-7 / Вейлан',
      preview: 'Солнечное Ядро зажглось — открыты Mekanism и AE2!'
    },
    'botania:life_essence': {
      dialog: 'd10_act3_gaia_veylan',
      tag: 'af_seen_d10',
      sender: 'Магистр Вейлан и Серафина',
      preview: 'Страж Гайи испытал вашу силу — древняя тайна маны раскрыта.'
    },
    'kubejs:seal_abyssal': {
      dialog: 'd11_act3_seal_complete',
      tag: 'af_seen_d11',
      sender: 'Инженер Кай «Ржавый»',
      preview: 'Кай взломал архивы и нашёл след в Изнанке (Otherside)!'
    },
    'kubejs:seed_datapad': {
      dialog: 'd13_twist2_project_seed',
      tag: 'af_seen_d13',
      sender: 'Инженер Кай / Эхо-Шесть',
      preview: '⚠ ТВИСТ #2: Файл «Проект Семя» расшифрован — кто вы на самом деле!'
    },
    'kubejs:harbinger_core': {
      dialog: 'd14_act4_harbinger_parley',
      tag: 'af_seen_d14',
      sender: 'HARBINGER-0 (Предвестник)',
      preview: 'Последняя запись памяти боевого титана Итерации #6.'
    },
    'kubejs:seal_rift': {
      dialog: 'd15_twist3_final_choice',
      tag: 'af_seen_d15',
      sender: 'АСТРА-7 / Все Союзники',
      preview: '⚠ ТВИСТ #3: АСТРА-7 сбрасывает маску — ВЫБОР КОНЦОВКИ КАМПАНИИ!'
    },
    'kubejs:aetherforge_heart': {
      dialog: 'd16_ending_harmony',
      tag: 'af_seen_d16',
      sender: 'Вейлан, Серафина, Валкан, Кай и АСТРА-7',
      preview: '✦ ЭПИЛОГ А: Завет Гармонии — Великий Разлом запечатан!'
    },
    'kubejs:singularity_crown': {
      dialog: 'd17_ending_singularity',
      tag: 'af_seen_d17',
      sender: 'АСТРА-7 (Архитектор Сингулярности)',
      preview: '✦ ЭПИЛОГ Б: Протокол Сингулярности — Новая Эра Машин!'
    }
  },

  // Привязка диалогов VNDialog к первому входу в каждое измерение
  dimensionDialogs: {
    'twilightforest:twilight_forest': {
      dialog: 'd02_twilight_veylan',
      tag: 'af_met_veylan',
      sender: 'Магистр Вейлан (Сумеречный Лес)',
      preview: 'Неизвестный магический сигнал из глубин Сумеречного Леса!'
    },
    'aether:the_aether': {
      dialog: 'd05_aether_seraphina',
      tag: 'af_met_seraphina',
      sender: 'Серафина (Небеса Эфира)',
      preview: 'Хранительница Небес вызывает чужаков на связь!'
    },
    'minecraft:the_nether': {
      dialog: 'd06_nether_valkan',
      tag: 'af_met_valkan',
      sender: 'Кузнец Валкан (Незер)',
      preview: 'Грубый голос на резервной частоте из огненной кузницы Незера!'
    },
    'undergarden:undergarden': {
      dialog: 'd09_undergarden_kai',
      tag: 'af_met_kai',
      sender: 'Инженер Кай «Ржавый» (Подсад)',
      preview: 'Эй, наверху! Кто-то наконец спустился в подземный слой!'
    },
    'deeperdarker:otherside': {
      dialog: 'd12_otherside_echo6',
      tag: 'af_met_echo6',
      sender: 'Эхо-Шесть (Изнанка)',
      preview: 'Искажённый сигнал... «Итерация Семь? Вы... вы всё-таки дошли?»'
    }
  },

  // Серверные хроники при сборке Печатей и финалов (1 раз на мир)
  actChronicles: {
    'kubejs:seal_resonance': {
      key: 'act1_complete',
      title: '§a✦ АКТ I ЗАВЕРШЁН — ПЕРВАЯ ПЕЧАТЬ ВОССТАНОВЛЕНА',
      lines: [
        '§7[АРХИВ #01] §f«Латунь и мана вновь звучат в унисон. Открыты Thermal Series и Waystones.»',
        '§7Нажмите §bПКМ по Эфирофону§7, чтобы прослушать передачу АСТРЫ-7!'
      ]
    },
    'kubejs:seal_solar': {
      key: 'act2_complete',
      title: '§6✦ АКТ II ЗАВЕРШЁН — СОЛНЕЧНОЕ ЯДРО ЗАЖГЛОСЬ',
      lines: [
        '§7[АРХИВ #02] §f«Небеса Эфира и пламя Незера объединены. Открыты Mekanism и AE2!»',
        '§7Впереди §3Акт III: Архивы Подземелий §7и встреча с Инженером Каем!'
      ]
    },
    'kubejs:seal_abyssal': {
      key: 'act3_complete',
      title: '§3✦ АКТ III ЗАВЕРШЁН — ПРОТОКОЛ ПРЕДВЕСТНИКА ВЗЛОМАН',
      lines: [
        '§7[АРХИВ #03] §f«Подземные архивы взломаны. Путь ведёт в Изнанку и к ядерной энергетике!»',
        '§7Нажмите §bПКМ по Эфирофону§7 — Кай передаёт срочные координаты!'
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
    }
  }
}
