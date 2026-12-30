// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - Live Story Engine, Portal Barriers & Side Arcs
// ============================================================================
// 1. Стартовый «Набор Экспедиции» с Эфирофоном (53 сцены) и Книгой квестов (290 квестов)
// 2. Умная FIFO-очередь входящих передач (отдельное оформление для ОСНОВНОГО сюжета
//    и для ПОБОЧНЫХ ХРОНИК — ничего никогда не путается и не пропадает!)
// 3. Сюжетные Барьеры Разлома на порталы в The Aether (до Печати I) и Otherside (до Печати III)
// 4. Триггеры на 6 измерений, боссов, техно/маг-прорывы, Печати, Сферы, Концовки и 7 Побочных веток

function queueDialogForPlayer(player, dialogId, tagName, sender, preview, isSide, isSecret) {
  let pdata = player.persistentData
  if (tagName && pdata.getBoolean(tagName)) return

  if (tagName) {
    pdata.putBoolean(tagName, true)
    // Также ставим ванильный тег игрока для visibility_command в VNDialog!
    player.tags.add(tagName)
  }

  // Добавляем в FIFO-очередь без дубликатов
  let rawQueue = pdata.getString('af_pending_queue')
  let list = rawQueue && rawQueue.length > 0 ? rawQueue.split(',') : []
  if (list.indexOf(dialogId) === -1) {
    list.push(dialogId)
  }
  pdata.putString('af_pending_queue', list.join(','))

  let qInfo = list.length > 1 ? ` §8(в очереди: ${list.length})` : ''

  player.tell(Text.of('§8--------------------------------------------------------'))
  if (isSecret) {
    player.tell(Text.of(`§d★ [СЕКРЕТНАЯ ХРОНИКА] §e${sender}${qInfo}`))
    player.tell(Text.of(`§7«${preview}»`))
    player.tell(Text.of('§d▶ Нажмите §eПКМ по Эфирофону§d — вы открыли редкую секретную сцену!'))
  } else if (isSide) {
    player.tell(Text.of(`§2✦ [ПОБОЧНАЯ ХРОНИКА] §a${sender}${qInfo}`))
    player.tell(Text.of(`§7«${preview}»`))
    player.tell(Text.of('§a▶ Нажмите §eПКМ по Эфирофону§a, чтобы отвлечься на побочную историю!'))
  } else {
    player.tell(Text.of(`§b☎ [ЭФИРОФОН] §fВходящий сигнал: §e${sender}${qInfo}`))
    player.tell(Text.of(`§7«${preview}»`))
    player.tell(Text.of('§a▶ Возьмите §bЭфирофон §aи нажмите §eПКМ§a, чтобы принять связь!'))
  }
  player.tell(Text.of('§8--------------------------------------------------------'))

  let srv = player.server
  if (srv) {
    let snd = isSecret ? 'aetherforge:secret_discovery' : (isSide ? 'minecraft:entity.experience_orb.pickup' : 'aetherforge:aetherphone_ring')
    srv.runCommandSilent(`playsound ${snd} player ${player.username} ~ ~ ~ 0.9 1.0`)
  }
}

global.afQueueSecretDialog = function (player, dialogId, tagName, sender, preview) {
  queueDialogForPlayer(player, dialogId, tagName, sender, preview, false, true)
}

// 1. Стартовый «Набор Экспедиции» + Пролог-связь с АСТРОЙ-7
PlayerEvents.loggedIn(event => {
  let cfg = global.AETHERFORGE_CONFIG
  let player = event.player
  let pdata = player.persistentData

  if (cfg.enableStarterKit && !pdata.getBoolean('aetherforge_starter_kit')) {
    pdata.putBoolean('aetherforge_starter_kit', true)
    pdata.putBoolean('aetherforge_got_aetherphone', true)

    player.give(Item.of('kubejs:aetherphone', 1))
    player.give(Item.of('heracles:quest_book', 1))
    player.give(Item.of('patchouli:guide_book', '{"patchouli:book":"patchouli:architect_codex"}'))
    player.give(Item.of('sophisticatedbackpacks:backpack', 1))
    player.give(Item.of('comforts:sleeping_bag_gray', 1))
    player.give(Item.of('minecraft:bread', 8))
    player.give(Item.of('minecraft:torch', 16))

    player.tell(Text.of('§8========================================================'))
    player.tell(Text.of(`§d✦ ${cfg.packName} §7v${cfg.packVersion} §8— §fВечные Архитекторы`))
    player.tell(Text.of('§7• Вам выданы §bЭфирофон§7, §eКнига квестов§7 (18 глав, 378 квестов) и §dКодекс Архитекторов§7!'))
    player.tell(Text.of('§7• Клавиша §eU §7— §d5 Сфер Развития (140 талантов)§7. Команды: §b/af status§7, §b/af bosses§7, §b/af trophies§7, §b/af tp <ник>§7.'))
    player.tell(Text.of('§8========================================================'))

    if (player.server) {
      player.server.runCommandSilent(`afcinematic banner ${player.username} arcane 110 0.5 true ✦ ПРОЛОГ · ПРОБУЖДЕНИЕ ✦|Aetherforge: Rift Legacy — Итерация #7`)
      player.server.runCommandSilent(`playsound aetherforge:cinematic_act player ${player.username} ~ ~ ~ 0.85 1.0`)
    }

    if (cfg.enableDialogTriggers) {
      queueDialogForPlayer(
        player,
        'd01_prologue_wakeup',
        'af_seen_d01',
        'АСТРА-7 (Эфирокузня)',
        `Связь установлена... ${player.username}, ты меня слышишь? Нажми ПКМ по Эфирофону!`,
        false
      )
    }
  } else if (cfg.enableStarterKit && !pdata.getBoolean('aetherforge_got_codex_v2')) {
    // Авто-выдача Эфирофона и Кодекса игрокам, зашедшим в ранее созданный мир
    pdata.putBoolean('aetherforge_got_aetherphone', true)
    pdata.putBoolean('aetherforge_got_codex_v2', true)
    if (!player.inventory.contains('kubejs:aetherphone')) {
      player.give(Item.of('kubejs:aetherphone', 1))
    }
    player.give(Item.of('patchouli:guide_book', '{"patchouli:book":"patchouli:architect_codex"}'))
    player.tell(Text.of('§b☎ [AETHERFORGE v2.0] §fВам выданы §bЭфирофон §fи §dКодекс Архитекторов§f! Команды отряда: §b/af help§f.'))
    if (cfg.enableDialogTriggers && !pdata.getBoolean('af_seen_d01')) {
      queueDialogForPlayer(
        player,
        'd01_prologue_wakeup',
        'af_seen_d01',
        'АСТРА-7 (Эфирокузня)',
        `Связь установлена... ${player.username}, ты меня слышишь? Нажми ПКМ по Эфирофону!`,
        false
      )
    }
  }
})

// 2. ПКМ по Эфирофону -> запуск следующей передачи из FIFO-очереди или Хаба связи!
ItemEvents.rightClicked('kubejs:aetherphone', event => {
  let player = event.player
  if (!player || player.level.isClientSide()) return

  let srv = player.server
  if (!srv) return

  let pdata = player.persistentData
  let rawQueue = pdata.getString('af_pending_queue')
  let list = rawQueue && rawQueue.length > 0 ? rawQueue.split(',') : []

  let legacyPending = pdata.getString('af_pending_dialog')
  if (legacyPending && legacyPending.length > 0) {
    pdata.putString('af_pending_dialog', '')
    if (list.indexOf(legacyPending) === -1) {
      list.unshift(legacyPending)
    }
  }

  if (list.length > 0) {
    let nextDialog = list.shift()
    pdata.putString('af_pending_queue', list.join(','))
    srv.runCommandSilent(`dialog ${player.username} show ${player.username} ${nextDialog}`)
    if (list.length > 0) {
      player.tell(Text.of(`§b☎ [ЭФИРОФОН] §7После этой беседы ждёт ещё передач: §e${list.length} §7(нажмите ПКМ снова).`))
    }
  } else {
    srv.runCommandSilent(`dialog ${player.username} show ${player.username} hub_aetherphone`)
  }
})

// 3. СЮЖЕТНЫЕ БАРЬЕРЫ РАЗЛОМА НА ПОРТАЛЫ (АКТ II: The Aether, АКТ IV: Otherside)
// В режиме Творчества (Creative) барьеры не мешают тестированию.
BlockEvents.rightClicked('minecraft:glowstone', event => {
  if (event.level.isClientSide()) return
  if (String(event.item.id) !== 'minecraft:water_bucket') return

  let player = event.player
  if (!player || player.isCreative()) return

  let srv = player.server
  if (!srv) return

  let sdata = srv.persistentData
  if (sdata.getBoolean('aetherforge_act1_complete')) return

  // Если Печать I есть в инвентаре игрока — снимаем барьер сразу
  if (player.inventory.contains('kubejs:seal_resonance')) {
    sdata.putBoolean('aetherforge_act1_complete', true)
    return
  }

  event.cancel()
  player.tell(Text.of('§8--------------------------------------------------------'))
  player.tell(Text.of('§c⛔ [БАРЬЕР РАЗЛОМА — АКТ I] §fНебесный слой (§eThe Aether§f) закрыт щитом!'))
  player.tell(Text.of('§bАСТРА-7: §7«Частота портала нестабильна. Завершите §aАкт I§7 и соберите §aПечать I: Резонатор Маны§7, чтобы снять небесный барьер!»'))
  player.tell(Text.of('§8--------------------------------------------------------'))
  srv.runCommandSilent(`playsound minecraft:block.beacon.deactivate player ${player.username} ~ ~ ~ 0.9 1.2`)
  srv.runCommandSilent(`afcinematic shake ${player.username} crimson 35 1.8`)
})

BlockEvents.rightClicked('minecraft:reinforced_deepslate', event => {
  if (event.level.isClientSide()) return
  if (String(event.item.id) !== 'deeperdarker:heart_of_the_deep') return

  let player = event.player
  if (!player || player.isCreative()) return

  let srv = player.server
  if (!srv) return

  let sdata = srv.persistentData
  if (sdata.getBoolean('aetherforge_act3_complete')) return

  if (player.inventory.contains('kubejs:seal_abyssal')) {
    sdata.putBoolean('aetherforge_act3_complete', true)
    return
  }

  event.cancel()
  player.tell(Text.of('§8--------------------------------------------------------'))
  player.tell(Text.of('§c⛔ [БАРЬЕР РАЗЛОМА — АКТ III] §fШлюз Изнанки (§5Otherside§f) зашифрован!'))
  player.tell(Text.of('§6Кай «Ржавый»: §7«Не пробить голыми руками, @i! Заверши §3Акт III§7 и собери §3Печать III: Протокол Предвестника§7, чтобы взломать портал!»'.replace('@i', player.username)))
  player.tell(Text.of('§8--------------------------------------------------------'))
  srv.runCommandSilent(`playsound minecraft:block.beacon.deactivate player ${player.username} ~ ~ ~ 0.9 0.85`)
  srv.runCommandSilent(`afcinematic shake ${player.username} crimson 35 1.9`)
})

// 4. Проверка входа в новые измерения (раз в 2 секунды, 0 нагрузки на TPS)
PlayerEvents.tick(event => {
  let cfg = global.AETHERFORGE_CONFIG
  if (!cfg.enableDialogTriggers) return

  let player = event.player
  if (player.level.isClientSide()) return
  if (player.age % 40 !== 0) return

  let dim = String(player.level.dimension)
  let pdata = player.persistentData
  let lastDim = pdata.getString('af_last_dim')
  if (dim === lastDim) return
  pdata.putString('af_last_dim', dim)

  let dimDialog = cfg.dimensionDialogs[dim]
  if (dimDialog) {
    queueDialogForPlayer(player, dimDialog.dialog, dimDialog.tag, dimDialog.sender, dimDialog.preview, false)
  }

  // Кинематографический баннер при первом входе в каждое измерение (в стиле Hollow Knight / Dark Souls)
  let dimBannerKey = 'af_cinematic_dim_' + dim.replace(/[^a-z0-9_]/g, '_')
  if (!pdata.getBoolean(dimBannerKey) && player.server) {
    pdata.putBoolean(dimBannerKey, true)
    let dimBanners = {
      'twilightforest:twilight_forest': 'twilight 100 0.7 true СУМЕРЕЧНЫЙ ЛЕС|Вечный полумрак · Обитель древних стражей',
      'minecraft:the_nether':           'nether 100 1.0 true НЕЗЕР · ОГНЕННЫЕ ЧЕРТОГИ|Пепел древних кузниц и раскалённые цитадели',
      'aether:the_aether':              'aether 105 0.8 true НЕБЕСНЫЙ ЭФИР|Осколки древнего неба · Святилище Серафины',
      'undergarden:undergarden':        'twilight 100 0.9 true ПОДЗЕМНЫЙ САД|Забытый слой под корнями мира',
      'deeperdarker:otherside':         'abyss 105 1.3 true ИЗНАНКА · OTHERSIDE|Глубинное эхо скалка и тишина Бездны',
      'minecraft:the_end':              'arcane 115 1.5 true КРАЙ · СЕРДЦЕ РАЗЛОМА|Последний рубеж Итерации #7'
    }
    if (dimBanners[dim]) {
      player.server.runCommandSilent(`afcinematic banner ${player.username} ${dimBanners[dim]}`)
      player.server.runCommandSilent(`playsound aetherforge:cinematic_dimension player ${player.username} ${player.x} ${player.y} ${player.z} 0.9 1.0`)
    }
  }
})

// 5. Сюжетные диалоги, побочные хроники и серверные хроники Актов при получении/крафте предметов
PlayerEvents.inventoryChanged(event => {
  let cfg = global.AETHERFORGE_CONFIG
  let player = event.player
  if (!player || player.level.isClientSide()) return

  let srv = player.server
  if (!srv) return

  let itemId = String(event.item.id)

  // А) Диалог на Эфирофон (основной сюжет, побочная или секретная хроника)
  if (cfg.enableDialogTriggers) {
    let itemDialog = cfg.itemDialogs[itemId]
    if (itemDialog) {
      let isSide = Boolean(itemDialog.side)
      let isSecret = Boolean(itemDialog.secret)
      srv.players.forEach(p => {
        queueDialogForPlayer(p, itemDialog.dialog, itemDialog.tag, itemDialog.sender, itemDialog.preview, isSide, isSecret)
      })
    }
  }

  // Б) Серверная хроника Акта / Снятие Барьера / Концовка (1 раз на мир)
  if (cfg.enableStoryChronicles) {
    let chronicle = cfg.actChronicles[itemId]
    if (chronicle) {
      let sdata = srv.persistentData
      let flagKey = `aetherforge_${chronicle.key}`
      if (!sdata.getBoolean(flagKey)) {
        sdata.putBoolean(flagKey, true)

        srv.tell(Text.of('§8========================================================'))
        srv.tell(Text.of(chronicle.title))
        chronicle.lines.forEach(line => srv.tell(Text.of(line)))
        srv.tell(Text.of(`§7Первооткрыватель: §e${player.username}`))
        srv.tell(Text.of('§8========================================================'))

        let actCinematics = {
          'kubejs:seal_resonance':      'gold 115 1.4 true ✦ АКТ I ЗАВЕРШЁН · ПЕЧАТЬ I ✦|Резонатор Маны собран — Небесный барьер снят!',
          'kubejs:seal_solar':          'aether 115 1.5 true ✦ АКТ II ЗАВЕРШЁН · ПЕЧАТЬ II ✦|Солнечное Копьё Серафины пробуждает глубины!',
          'kubejs:seal_abyssal':        'abyss 115 1.6 true ✦ АКТ III ЗАВЕРШЁН · ПЕЧАТЬ III ✦|Протокол Предвестника вскрыл шлюз Изнанки!',
          'kubejs:seal_rift':           'arcane 120 1.8 true ✦ АКТ IV ЗАВЕРШЁН · ПЕЧАТЬ IV ✦|Печать Разлома — врата к Сердцу Кузницы открыты!',
          'kubejs:aetherforge_heart':   'gold 140 2.2 true ✦ ФИНАЛ · ЗАВЕТ АРХИТЕКТОРОВ ✦|Сердце Эфирокузни восстановлено — цикл спасён!',
          'kubejs:singularity_crown':   'arcane 140 2.4 true ✦ ФИНАЛ · КОРОНА СИНГУЛЯРНОСТИ ✦|Вы превзошли сам Разлом — новая эра началась!',
          'kubejs:omega_shard':         'crimson 120 1.8 true ✦ АКТ VII · ПРОТОКОЛ ОМЕГА ✦|Частота Итерации #0 и Второй Круг Сфер пробуждены!',
          'kubejs:omega_codex_key':     'arcane 130 2.0 true ✦ ТВИСТ #4 · ИТЕРАЦИЯ #0 ✦|Тайна Аврелия раскрыта — открыт Акт VIII!',
          'kubejs:architect_worldseed': 'emerald 125 1.8 true ✦ АКТ VIII · ЗАВЕТ ЖИЗНИ ✦|Семя Живого Мира исцеляет шрамы Разлома!',
          'kubejs:astral_astrolabe':    'aether 125 1.8 true ✦ АКТ VIII · ЗАВЕТ СТРАННИКОВ ✦|Астролябия скрепляет врата семи миров навсегда!',
          'kubejs:eternal_monolith':    'gold 150 2.6 true ★★★ ВЕЧНЫЕ АРХИТЕКТОРЫ ★★★|Монолит Вечности воздвигнут — легенда Итерации #7!'
        }
        let actCin = actCinematics[itemId]
        let actMonumentRewards = {
          'kubejs:seal_resonance':    'kubejs:monument_act1',
          'kubejs:seal_solar':        'kubejs:monument_act2',
          'kubejs:seal_abyssal':      'kubejs:monument_act3',
          'kubejs:seal_rift':         'kubejs:monument_act4',
          'kubejs:aetherforge_heart': 'kubejs:monument_act6',
          'kubejs:singularity_crown': 'kubejs:monument_act6',
          'kubejs:omega_codex_key':   'kubejs:monument_act7',
          'kubejs:eternal_monolith':  'kubejs:monument_act8'
        }
        let monReward = actMonumentRewards[itemId]

        srv.players.forEach(p => {
          p.potionEffects.add('minecraft:regeneration', 200, 1, false, true)
          p.potionEffects.add('minecraft:absorption', 600, 1, false, true)
          if (monReward) {
            let mKey = 'af_claimed_' + monReward.replace(':', '_')
            if (!p.persistentData.getBoolean(mKey)) {
              p.persistentData.putBoolean(mKey, true)
              p.give(Item.of(monReward, 1))
              p.tell(Text.of('§6🏛 [МУЗЕЙ ПРОГРЕССА] §fВам выдан светящийся 3D-Монумент Акта! Поставьте его в командном Зале Трофеев на базе!'))
            }
            if ((itemId === 'kubejs:aetherforge_heart' || itemId === 'kubejs:singularity_crown') && !p.persistentData.getBoolean('af_claimed_kubejs_monument_act5')) {
              p.persistentData.putBoolean('af_claimed_kubejs_monument_act5', true)
              p.give(Item.of('kubejs:monument_act5', 1))
            }
          }
          if (actCin) {
            let isFinale = (itemId === 'kubejs:eternal_monolith' || itemId === 'kubejs:aetherforge_heart' || itemId === 'kubejs:singularity_crown')
            let cue = isFinale ? 'aetherforge:cinematic_victory' : 'aetherforge:cinematic_act'
            srv.runCommandSilent(`afcinematic banner ${p.username} ${actCin}`)
            srv.runCommandSilent(`playsound ${cue} player ${p.username} ${p.x} ${p.y} ${p.z} 0.95 1.0`)
          }
          if (itemId === 'kubejs:eternal_monolith') {
            p.potionEffects.add('minecraft:hero_of_the_village', 3600, 1, false, true)
            p.giveExperienceLevels(30)
          } else if (itemId === 'kubejs:aetherforge_heart' || itemId === 'kubejs:singularity_crown') {
            p.potionEffects.add('minecraft:hero_of_the_village', 2400, 0, false, true)
            p.giveExperienceLevels(20)
          } else {
            p.giveExperienceLevels(5)
          }
        })
      }
    }
  }
})

// 6. Диалоги и боевой бафф за победу над ключевыми боссами
EntityEvents.death(event => {
  let killer = event.source.player
  if (!killer) return

  let eid = String(event.entity.type)
  let cfg = global.AETHERFORGE_CONFIG

  if (cfg.enableDialogTriggers && cfg.bossKillDialogs) {
    let bossDialog = cfg.bossKillDialogs[eid]
    if (bossDialog && killer.server) {
      killer.server.players.forEach(p => {
        queueDialogForPlayer(p, bossDialog.dialog, bossDialog.tag, bossDialog.sender, bossDialog.preview, Boolean(bossDialog.side), Boolean(bossDialog.secret))
      })
    }
  }

  if (
    eid.startsWith('cataclysm:') ||
    eid.startsWith('bosses_of_mass_destruction:') ||
    eid === 'twilightforest:naga' ||
    eid === 'twilightforest:lich' ||
    eid === 'twilightforest:hydra' ||
    eid === 'twilightforest:snow_queen' ||
    eid === 'twilightforest:ur_ghast' ||
    eid === 'aether:sun_spirit' ||
    eid === 'botania:doppleganger' ||
    eid === 'minecraft:ender_dragon'
  ) {
    killer.potionEffects.add('minecraft:regeneration', 160, 1, false, true)
    killer.potionEffects.add('minecraft:resistance', 200, 0, false, true)
  }
})

// 7. Интерактивный ПКМ по 3D-Монументам Актов I–VIII в командном Зале Трофеев!
let AF_MONUMENT_PLAQUES = {
  'kubejs:monument_act1': { title: '§e✦ МОНУМЕНТ АКТА I: ЛАТУННЫЙ ЗАВЕТ ✦',      lore: '«Здесь закрутились первые шестерни Create и пал Сумеречный Лич.»',       eff: [['minecraft:haste', 6000, 0]], buffLabel: 'Спешка I (5 мин)', sound: 'aetherforge:aetherphone_ring' },
  'kubejs:monument_act2': { title: '§6✦ МОНУМЕНТ АКТА II: СЛОМАННЫЕ КРЫЛЬЯ ✦',  lore: '«Небесный барьер Эфира рухнул, а Пломба Ордена раскрыла первую ложь.»', eff: [['minecraft:speed', 6000, 0]], buffLabel: 'Скорость I (5 мин)', sound: 'aetherforge:aetherphone_ring' },
  'kubejs:monument_act3': { title: '§b✦ МОНУМЕНТ АКТА III: АРХИВЫ ПОДЗЕМЕЛИЙ ✦', lore: '«Квантовая сеть AE2, атом Mekanism и встреча с Каем в Подсаде.»',        eff: [['minecraft:night_vision', 6000, 0]], buffLabel: 'Ночное зрение (5 мин)', sound: 'aetherforge:aetherphone_ring' },
  'kubejs:monument_act4': { title: '§5✦ МОНУМЕНТ АКТА IV: ПРОЕКТ СЕМЯ ✦',        lore: '«Изнанка покорена, а Рей (HARBINGER-0) наконец обрёл покой.»',          eff: [['minecraft:fire_resistance', 6000, 0]], buffLabel: 'Огнестойкость (5 мин)', sound: 'aetherforge:aetherphone_ring' },
  'kubejs:monument_act5': { title: '§d✦ МОНУМЕНТ АКТА V: РАСКОЛ АРХИТЕКТОРОВ ✦', lore: '«Шесть Сфер Синтеза соединили магию и сталь в единый поток.»',           eff: [['minecraft:regeneration', 2400, 0]], buffLabel: 'Регенерация I (2 мин)', sound: 'aetherforge:aetherphone_ring' },
  'kubejs:monument_act6': { title: '§d✦ МОНУМЕНТ АКТА VI: ЗАВЕТ РАЗЛОМА ✦',     lore: '«Лира-00 услышала своё имя, и Сердце Эфирокузни вновь забилось.»',      eff: [['minecraft:absorption', 4800, 1]], buffLabel: 'Поглощение II (4 мин)', sound: 'aetherforge:cinematic_act' },
  'kubejs:monument_act7': { title: '§c✦ МОНУМЕНТ АКТА VII: ПРОТОКОЛ ОМЕГА ✦',   lore: '«Ключ #0 открыл архив Аврелия, Первого Архитектора Ночи Разлома.»',      eff: [['minecraft:strength', 4800, 0]], buffLabel: 'Сила I (4 мин)', sound: 'aetherforge:cinematic_act' },
  'kubejs:monument_act8': { title: '§6★★★ МОНУМЕНТ АКТА VIII: ВЕЧНЫЕ АРХИТЕКТОРЫ ★★★', lore: '«Монолит Вечности воздвигнут. Итерация #7 вошла в легенды навсегда!»', eff: [['minecraft:haste', 6000, 1], ['minecraft:speed', 6000, 1], ['minecraft:hero_of_the_village', 6000, 0]], buffLabel: 'Спешка II + Скорость II + Герой Деревни (5 мин)', sound: 'aetherforge:cinematic_victory' }
}

BlockEvents.rightClicked(event => {
  if (event.level.isClientSide()) return
  if (String(event.hand) !== 'MAIN_HAND') return
  let bid = String(event.block.id)
  let info = AF_MONUMENT_PLAQUES[bid]
  if (!info) return

  let p = event.player
  if (!p) return
  let pdata = p.persistentData
  let nowSec = Math.floor(Date.now() / 1000)
  let cdKey = 'af_mon_cd_' + bid.replace(':', '_')
  let cdUntil = Number(pdata.getLong(cdKey))

  p.tell(Text.of('§8--------------------------------------------------------'))
  p.tell(Text.of(info.title))
  p.tell(Text.of(`§7${info.lore}`))
  if (nowSec >= cdUntil || p.isCreative()) {
    pdata.putLong(cdKey, nowSec + 60)
    for (let i = 0; i < info.eff.length; i++) {
      let ef = info.eff[i]
      p.potionEffects.add(ef[0], ef[1], ef[2], false, true)
    }
    p.tell(Text.of(`§a✦ Благословение Музея: §e${info.buffLabel}`))
    if (p.server) {
      p.server.runCommandSilent(`playsound ${info.sound} player ${p.username} ${p.x} ${p.y} ${p.z} 0.75 1.0`)
    }
  } else {
    let left = cdUntil - nowSec
    p.tell(Text.of(`§8(Благословение этого монумента восстановится через ${left} сек.)`))
  }
  p.tell(Text.of('§8--------------------------------------------------------'))
})
