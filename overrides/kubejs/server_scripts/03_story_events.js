// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - Live VNDialog Triggers, Aetherphone & Events
// ============================================================================
// 1. Дружелюбный стартовый набор с Эфирофоном (kubejs:aetherphone) и Книгой квестов
// 2. Авто-уведомление о входящих передачах при входе в новые измерения и крафте вех
//    (НЕ перекрывает экран посреди боя — игрок сам открывает ПКМ по Эфирофону!)
// 3. ПКМ по Эфирофону открывает срочную передачу или меню связи со всеми 7 персонажами
// 4. Кооперативные хроники и праздничные баффы за Акты и Концовки

function queueDialogForPlayer(player, dialogId, tagName, sender, preview) {
  const pdata = player.persistentData
  if (tagName && pdata.getBoolean(tagName)) return

  if (tagName) {
    pdata.putBoolean(tagName, true)
    // Также ставим ванильный тег игрока для visibility_command в VNDialog!
    player.tags.add(tagName)
  }

  pdata.putString('af_pending_dialog', dialogId)

  player.tell(Text.of('§8--------------------------------------------------------'))
  player.tell(Text.of(`§b☎ [ЭФИРОФОН] §fВходящий сигнал: §e${sender}`))
  player.tell(Text.of(`§7«${preview}»`))
  player.tell(Text.of('§a▶ Возьмите §bЭфирофон §aи нажмите §eПКМ§a, чтобы принять связь!'))
  player.tell(Text.of('§8--------------------------------------------------------'))

  const server = player.server
  if (server) {
    server.runCommandSilent(`playsound minecraft:block.amethyst_block.chime player ${player.username} ~ ~ ~ 0.9 1.15`)
  }
}

// 1. Стартовый «Набор Экспедиции» + Пролог-связь с АСТРОЙ-7
PlayerEvents.loggedIn(event => {
  const cfg = global.AETHERFORGE_CONFIG
  const player = event.player
  const pdata = player.persistentData

  if (cfg.enableStarterKit && !pdata.getBoolean('aetherforge_starter_kit')) {
    pdata.putBoolean('aetherforge_starter_kit', true)

    player.give(Item.of('kubejs:aetherphone', 1))
    player.give(Item.of('heracles:quest_book', 1))
    player.give(Item.of('sophisticatedbackpacks:backpack', 1))
    player.give(Item.of('comforts:sleeping_bag_gray', 1))
    player.give(Item.of('minecraft:bread', 8))
    player.give(Item.of('minecraft:torch', 16))

    player.tell(Text.of('§8========================================================'))
    player.tell(Text.of(`§d✦ ${cfg.packName} §7v${cfg.packVersion} §8— §fЗавет Разлома`))
    player.tell(Text.of('§7• Вам выдан §bЭфирофон§7 (сюжетные диалоги) и §eКнига квестов Heracles§7.'))
    player.tell(Text.of('§7• В каждом измерении вас ждут §6живые персонажи§7, твисты и выбор концовки!'))
    player.tell(Text.of('§8========================================================'))

    if (cfg.enableDialogTriggers) {
      queueDialogForPlayer(
        player,
        'd01_prologue_wakeup',
        'af_seen_d01',
        'АСТРА-7 (Эфирокузня)',
        'Связь установлена... @i, ты меня слышишь? Нажми ПКМ по Эфирофону!'
      )
    }
  }
})

// 2. ПКМ по Эфирофону -> запуск ожидающего сюжетного диалога или Хаба связи!
ItemEvents.rightClicked('kubejs:aetherphone', event => {
  const player = event.player
  if (!player || player.level.isClientSide()) return

  const server = player.server
  if (!server) return

  const pdata = player.persistentData
  const pending = pdata.getString('af_pending_dialog')

  if (pending && pending.length > 0) {
    pdata.putString('af_pending_dialog', '')
    server.runCommandSilent(`dialog ${player.username} show ${player.username} ${pending}`)
  } else {
    server.runCommandSilent(`dialog ${player.username} show ${player.username} hub_aetherphone`)
  }
})

// 3. Проверка входа в новые измерения (раз в 2 секунды, 0 нагрузки на TPS)
PlayerEvents.tick(event => {
  const cfg = global.AETHERFORGE_CONFIG
  if (!cfg.enableDialogTriggers) return

  const player = event.player
  if (player.level.isClientSide()) return
  if (player.age % 40 !== 0) return

  const dim = String(player.level.dimension)
  const pdata = player.persistentData
  const lastDim = pdata.getString('af_last_dim')
  if (dim === lastDim) return
  pdata.putString('af_last_dim', dim)

  const dInfo = cfg.dimensionDialogs[dim]
  if (dInfo) {
    queueDialogForPlayer(player, dInfo.dialog, dInfo.tag, dInfo.sender, dInfo.preview)
  }
})

// 4. Сюжетные диалоги и серверные хроники при получении/крафте ключевых предметов
PlayerEvents.inventoryChanged(event => {
  const cfg = global.AETHERFORGE_CONFIG
  const player = event.player
  if (!player || player.level.isClientSide()) return

  const server = player.server
  if (!server) return

  const itemId = String(event.item.id)

  // А) Диалог на Эфирофон для этого игрока (и всех тиммейтов онлайн!)
  if (cfg.enableDialogTriggers) {
    const dInfo = cfg.itemDialogs[itemId]
    if (dInfo) {
      server.players.forEach(p => {
        queueDialogForPlayer(p, dInfo.dialog, dInfo.tag, dInfo.sender, dInfo.preview)
      })
    }
  }

  // Б) Серверная хроника Акта / Концовки (1 раз на мир)
  if (cfg.enableStoryChronicles) {
    const chronicle = cfg.actChronicles[itemId]
    if (chronicle) {
      const sdata = server.persistentData
      const flagKey = `aetherforge_${chronicle.key}`
      if (!sdata.getBoolean(flagKey)) {
        sdata.putBoolean(flagKey, true)

        server.tell(Text.of('§8========================================================'))
        server.tell(Text.of(chronicle.title))
        chronicle.lines.forEach(line => server.tell(Text.of(line)))
        server.tell(Text.of(`§7Первооткрыватель: §e${player.username}`))
        server.tell(Text.of('§8========================================================'))

        server.players.forEach(p => {
          p.potionEffects.add('minecraft:regeneration', 200, 1, false, true)
          p.potionEffects.add('minecraft:absorption', 600, 1, false, true)
          if (itemId === 'kubejs:aetherforge_heart' || itemId === 'kubejs:singularity_crown') {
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

// 5. Небольшой боевой бафф победителю ключевых боссов
EntityEvents.death(event => {
  const killer = event.source.player
  if (!killer) return

  const eid = String(event.entity.type)
  if (
    eid.startsWith('cataclysm:') ||
    eid.startsWith('bosses_of_mass_destruction:') ||
    eid === 'twilightforest:lich' ||
    eid === 'twilightforest:hydra' ||
    eid === 'twilightforest:snow_queen' ||
    eid === 'twilightforest:ur_ghast' ||
    eid === 'aether:sun_spirit' ||
    eid === 'botania:doppleganger'
  ) {
    killer.potionEffects.add('minecraft:regeneration', 160, 1, false, true)
    killer.potionEffects.add('minecraft:resistance', 200, 0, false, true)
  }
})
