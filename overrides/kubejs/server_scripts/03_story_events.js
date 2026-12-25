// ============================================================================
// AETHERFORGE: RIFT LEGACY - Story Chronicles, Starter Kit & Co-op Events
// ============================================================================
// 1. Комфортный «Набор Экспедиции» при первом входе (Книга квестов + рюкзак)
// 2. Сюжетные хроники Архитекторов при сборке каждой Печати Акта (1 раз на мир)
// 3. Кооперативные оповещения и награды при победе над ключевыми боссами
// 4. Торжественный финал при возрождении Сердца Эфирокузни (Акт V)

// 1. Дружелюбный старт без духоты и хаоса
PlayerEvents.loggedIn(event => {
  const cfg = global.AETHERFORGE_CONFIG
  const player = event.player
  const pdata = player.persistentData

  if (cfg.enableStarterKit && !pdata.getBoolean('aetherforge_starter_kit')) {
    pdata.putBoolean('aetherforge_starter_kit', true)

    player.give(Item.of('heracles:quest_book', 1))
    player.give(Item.of('sophisticatedbackpacks:backpack', 1))
    player.give(Item.of('comforts:sleeping_bag_gray', 1))
    player.give(Item.of('minecraft:bread', 8))
    player.give(Item.of('minecraft:torch', 16))

    player.tell(Text.of('§8========================================================'))
    player.tell(Text.of(`§d✦ ${cfg.packName} §7v${cfg.packVersion} §8— §fХроники Разлома`))
    player.tell(Text.of('§7• Откройте §bКнигу квестов (ПКМ)§7 — там расписан сюжет и все §e5 Актов§7.'))
    player.tell(Text.of('§7• Вы получили §eНабор Экспедиции§7: книгу квестов, рюкзак и спальник.'))
    player.tell(Text.of('§7• Распределяйте роли (§6Индустрия§7, §bМагия§7, §aБоссы§7) — Печати объединяют всё!'))
    player.tell(Text.of('§7• Готовьте разные блюда §eFarmer\'s Delight§7 — за разнообразие даются доп. сердца.'))
    player.tell(Text.of('§8========================================================'))
  }
})

// 2. Хроники Актов при получении/крафте сюжетной Печати или Сердца Эфирокузни
PlayerEvents.inventoryChanged(event => {
  const cfg = global.AETHERFORGE_CONFIG
  if (!cfg.enableStoryChronicles) return

  const itemId = String(event.item.id)
  const chronicle = cfg.actChronicles[itemId]
  if (!chronicle) return

  const player = event.player
  const server = player.server
  if (!server) return

  const sdata = server.persistentData
  const flagKey = `aetherforge_${chronicle.key}`

  if (!sdata.getBoolean(flagKey)) {
    sdata.putBoolean(flagKey, true)

    server.tell(Text.of('§8========================================================'))
    server.tell(Text.of(chronicle.title))
    chronicle.lines.forEach(line => {
      server.tell(Text.of(line))
    })
    server.tell(Text.of(`§7Первооткрыватель: §e${player.username}`))
    server.tell(Text.of('§8========================================================'))

    // Командное празднование и короткий бонус всем игрокам онлайн
    server.players.forEach(p => {
      p.potionEffects.add('minecraft:regeneration', 200, 1, false, true)
      p.potionEffects.add('minecraft:absorption', 600, 1, false, true)
      if (itemId === 'kubejs:aetherforge_heart') {
        p.potionEffects.add('minecraft:hero_of_the_village', 2400, 0, false, true)
        p.giveExperienceLevels(15)
      } else {
        p.giveExperienceLevels(5)
      }
    })
  }
})

// 3. Сюжетные хроники и командный бафф при первом убийстве ключевых боссов
EntityEvents.death(event => {
  const cfg = global.AETHERFORGE_CONFIG
  if (!cfg.enableStoryChronicles) return

  const entityId = String(event.entity.type)
  const msg = cfg.bossChronicles[entityId]
  if (!msg) return

  const server = event.entity.server
  if (!server) return

  const sdata = server.persistentData
  const bossFlag = `aetherforge_boss_${entityId.replace(':', '_')}`

  if (!sdata.getBoolean(bossFlag)) {
    sdata.putBoolean(bossFlag, true)
    server.tell(Text.of(msg))
  }

  // Небольшой боевой бафф победителю
  const killer = event.source.player
  if (killer) {
    killer.potionEffects.add('minecraft:regeneration', 160, 1, false, true)
    killer.potionEffects.add('minecraft:resistance', 200, 0, false, true)
  }
})
