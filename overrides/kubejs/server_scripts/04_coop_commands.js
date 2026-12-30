// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - Co-op Team Commands & Boss Progress Tracker
// ============================================================================
// Команды (работают у ВСЕХ игроков без OP!):
//   /af status      — прогресс Актов, Барьеров, боссов (X/30) и сюжета
//   /af bosses      — список всех 30 уникальных боссов (побеждён / ждёт боя)
//   /af tp <ник>    — кооперативный телепорт к другу (1 Аметист или 1 Жемчуг Края, КД 60с)
//   /af help        — справка по командам сборки

let AF_ALL_30_BOSSES = [
  // Twilight Forest (8)
  { id: 'twilightforest:naga', name: 'Нага', cat: 'Twilight' },
  { id: 'twilightforest:lich', name: 'Сумеречный Лич', cat: 'Twilight' },
  { id: 'twilightforest:minoshroom', name: 'Миногриб', cat: 'Twilight' },
  { id: 'twilightforest:hydra', name: 'Гидра', cat: 'Twilight' },
  { id: 'twilightforest:knight_phantom', name: 'Рыцарь-Фантом', cat: 'Twilight' },
  { id: 'twilightforest:ur_ghast', name: 'Ур-Гаст', cat: 'Twilight' },
  { id: 'twilightforest:alpha_yeti', name: 'Альфа-Йети', cat: 'Twilight' },
  { id: 'twilightforest:snow_queen', name: 'Снежная Королева', cat: 'Twilight' },
  // Aether + Mowzie + Aquamirae (7)
  { id: 'aether:slider', name: 'Слайдер', cat: 'Небеса/Моря' },
  { id: 'aether:valkyrie_queen', name: 'Королева Валькирий', cat: 'Небеса/Моря' },
  { id: 'aether:sun_spirit', name: 'Дух Солнца', cat: 'Небеса/Моря' },
  { id: 'mowziesmobs:ferrous_wroughtnaut', name: 'Рыцарь-Автомат', cat: 'Небеса/Моря' },
  { id: 'mowziesmobs:umvuthi', name: 'Умвути', cat: 'Небеса/Моря' },
  { id: 'mowziesmobs:frostmaw', name: 'Морозный Зев', cat: 'Небеса/Моря' },
  { id: 'aquamirae:captain_cornelia', name: 'Капитан Корнелия', cat: 'Небеса/Моря' },
  // Cataclysm (7)
  { id: 'cataclysm:netherite_monstrosity', name: 'Незеритовое Чудовище', cat: 'Cataclysm' },
  { id: 'cataclysm:ignis', name: 'Игнис', cat: 'Cataclysm' },
  { id: 'cataclysm:ancient_remnant', name: 'Древний Останок', cat: 'Cataclysm' },
  { id: 'cataclysm:the_leviathan', name: 'Левиафан', cat: 'Cataclysm' },
  { id: 'cataclysm:the_harbinger', name: 'Предвестник', cat: 'Cataclysm' },
  { id: 'cataclysm:maledictus', name: 'Маледиктус', cat: 'Cataclysm' },
  { id: 'cataclysm:ender_guardian', name: 'Страж Края', cat: 'Cataclysm' },
  // BoMD & Ancient Guardians (8)
  { id: 'bosses_of_mass_destruction:lich', name: 'Ночной Лич', cat: 'Бездна' },
  { id: 'bosses_of_mass_destruction:gauntlet', name: 'Перчатка Незера', cat: 'Бездна' },
  { id: 'bosses_of_mass_destruction:void_blossom', name: 'Цветок Пустоты', cat: 'Бездна' },
  { id: 'bosses_of_mass_destruction:obsidilith', name: 'Обсидилит', cat: 'Бездна' },
  { id: 'undergarden:forgotten_guardian', name: 'Забытый Страж', cat: 'Бездна' },
  { id: 'botania:doppleganger', name: 'Страж Гайи', cat: 'Бездна' },
  { id: 'minecraft:warden', name: 'Хранитель (Warden)', cat: 'Бездна' },
  { id: 'minecraft:ender_dragon', name: 'Дракон Края', cat: 'Бездна' }
]

let AF_BOSS_ID_SET = {}
for (let i = 0; i < AF_ALL_30_BOSSES.length; i++) {
  AF_BOSS_ID_SET[AF_ALL_30_BOSSES[i].id] = AF_ALL_30_BOSSES[i].name
}

// 1. Отслеживание всех 30 уникальных боссов на уровне мира + кооп-бафф команде рядом!
EntityEvents.death(event => {
  let eid = String(event.entity.type)
  if (!AF_BOSS_ID_SET[eid]) return

  let killer = event.source.player
  let srv = event.entity.server
  if (!srv) return

  let sdata = srv.persistentData
  let rawSlain = sdata.getString('af_slain_bosses')
  let slainList = rawSlain && rawSlain.length > 0 ? rawSlain.split(',') : []

  let isFirstKill = slainList.indexOf(eid) === -1
  if (isFirstKill) {
    slainList.push(eid)
    sdata.putString('af_slain_bosses', slainList.join(','))
    let bossName = AF_BOSS_ID_SET[eid]
    let killerName = killer ? killer.username : 'Отряд Архитекторов'
    srv.tell(Text.of(`§6★ [ЗАЛ ТРОФЕЕВ] §e${bossName} §fповержен! §7(Победитель: §b${killerName}§7 · Прогресс: §a${slainList.length}/30§7)`))
    // Секретная хроника #4: 15 из 30 боссов Зала Трофеев (Экватор Легенд!)
    if (slainList.length >= 15 && global.afQueueSecretDialog) {
      srv.players.forEach(p => {
        if (!p.persistentData.getBoolean('af_seen_x04')) {
          global.afQueueSecretDialog(
            p,
            'x04_secret_trophy_master',
            'af_seen_x04',
            'Валкан, Серафина и Лира (Секрет!)',
            'Половина Зала Трофеев (15/30 боссов) покорена — торжественный салют команды!'
          )
        }
      })
    }
  }

  // Кооперативный боевой бафф и честная награда за участие всем игрокам в радиусе 48 блоков
  let bx = event.entity.x
  let by = event.entity.y
  let bz = event.entity.z
  let bdim = String(event.entity.level.dimension)
  let isHighTierBoss = (
    eid.startsWith('cataclysm:') ||
    eid === 'botania:doppleganger' ||
    eid === 'minecraft:warden' ||
    eid === 'minecraft:ender_dragon' ||
    eid === 'aether:sun_spirit' ||
    eid === 'bosses_of_mass_destruction:obsidilith'
  )
  let xpBonus = isHighTierBoss ? 5 : 3
  let participants = []
  srv.players.forEach(p => {
    if (String(p.level.dimension) !== bdim) return
    let dx = p.x - bx
    let dy = p.y - by
    let dz = p.z - bz
    if (dx * dx + dy * dy + dz * dz <= 48 * 48) {
      p.potionEffects.add('minecraft:regeneration', 160, 1, false, true)
      p.potionEffects.add('minecraft:resistance', 200, 0, false, true)
      p.giveExperienceLevels(xpBonus)
      participants.push(p)
    }
  })
  if (participants.length > 0) {
    let bTitle = AF_BOSS_ID_SET[eid]
    for (let i = 0; i < participants.length; i++) {
      participants[i].tell(Text.of(`§a✦ [КООП-НАГРАДА] §7За участие в бою с §e${bTitle}§7: §a+${xpBonus} ур. опыта §7и боевой бафф победы!`))
    }
  }
})

// Вспомогательные функции вывода
function showAfHelp(player) {
  player.tell(Text.of('§8========================================================'))
  player.tell(Text.of('§6✦ §eAETHERFORGE: RIFT LEGACY §7— Команды экспедиции'))
  player.tell(Text.of('§b/af status §7— текущий Акт, Барьеры, боссы (X/30) и хроники'))
  player.tell(Text.of('§b/af bosses §7— подробный список всех 30 боссов Зала Трофеев'))
  player.tell(Text.of('§b/af trophies §7— забрать открытые командой 3D-Монументы для Музея на базе'))
  player.tell(Text.of('§b/af tp <ник> §7— телепорт к другу (§d1 Аметист §7или §31 Жемчуг Края§7, КД 60с)'))
  player.tell(Text.of('§b/af codex §7— восстановить утерянный Кодекс Архитекторов (Patchouli)'))
  player.tell(Text.of('§8========================================================'))
}

function showAfStatus(player) {
  let srv = player.server
  if (!srv) return
  let sdata = srv.persistentData

  let a1 = sdata.getBoolean('aetherforge_act1_complete')
  let a2 = sdata.getBoolean('aetherforge_act2_complete')
  let a3 = sdata.getBoolean('aetherforge_act3_complete')
  let a4 = sdata.getBoolean('aetherforge_act4_complete')
  let endA = sdata.getBoolean('aetherforge_ending_harmony_complete')
  let endB = sdata.getBoolean('aetherforge_ending_singularity_complete')
  let badge100 = sdata.getBoolean('aetherforge_trophy_hall_100_complete')
  let a7Start = sdata.getBoolean('aetherforge_act7_omega_awakened')
  let a7Done = sdata.getBoolean('aetherforge_act7_iteration_zero_unlocked')
  let a8Monolith = sdata.getBoolean('aetherforge_act8_eternal_monolith_complete')

  let curAct = '§aАкт I: Латунный Завет'
  if (a8Monolith) curAct = '§6★★★ АКТ VIII ПРОЙДЕН: Монолит Вечных Архитекторов! ★★★'
  else if (a7Done) curAct = '§dАкт VIII: Вечные Архитекторы (Совет Семи и Заветы)'
  else if (a7Start) curAct = '§cАкт VII: Протокол Омега (4 Опоры и Итерация #0)'
  else if (badge100) curAct = '§6★ Зал Трофеев 100% — готов к Акту VII (Осколок Омега) ★'
  else if (endA) curAct = '§dАкт VI: Постгейм (Гармония) · Доступен Акт VII!'
  else if (endB) curAct = '§bАкт VI: Постгейм (Сингулярность) · Доступен Акт VII!'
  else if (a4) curAct = '§5Акт V: Раскол Архитекторов (6 Сфер Синтеза)'
  else if (a3) curAct = '§3Акт IV: Проект Семя (Otherside и Ядерная эра)'
  else if (a2) curAct = '§bАкт III: Архивы Подземелий (Mekanism, AE2, Подсад)'
  else if (a1) curAct = '§eАкт II: Сломанные Крылья (Thermal, Aether, Незер)'

  let rawSlain = sdata.getString('af_slain_bosses')
  let slainCount = rawSlain && rawSlain.length > 0 ? rawSlain.split(',').length : 0

  let sideTags = ['af_seen_s01', 'af_seen_s02', 'af_seen_s03', 'af_seen_s04', 'af_seen_s05', 'af_seen_s06', 'af_seen_s07', 'af_seen_s08', 'af_seen_s09', 'af_seen_s10', 'af_seen_s11', 'af_seen_s12']
  let sideCount = 0
  for (let i = 0; i < sideTags.length; i++) {
    if (player.tags.contains(sideTags[i]) || player.persistentData.getBoolean(sideTags[i])) sideCount++
  }

  let bAether = a1 ? '§a✔ Открыт' : '§c🔒 Нужна Печать I'
  let bUnder = a2 ? '§a✔ Открыт' : '§c🔒 Нужна Печать II'
  let bOther = a3 ? '§a✔ Открыт' : '§c🔒 Нужна Печать III'

  player.tell(Text.of('§8========================================================'))
  player.tell(Text.of('§6✦ §eСТАТУС КАМПАНИИ AETHERFORGE v3.0 §7(Командный прогресс)'))
  player.tell(Text.of(`§7• Этап: ${curAct}`))
  player.tell(Text.of(`§7• Барьеры: §2Сумерки §a✔ §8| §eЭфир ${bAether} §8| §3Подсад ${bUnder} §8| §5Изнанка ${bOther}`))
  player.tell(Text.of(`§7• Зал Трофеев (боссы): §e${slainCount} / 30 §8(список: §b/af bosses§8)`))
  player.tell(Text.of(`§7• Побочные Хроники (ваши): §a${sideCount} / 12`))
  let flags = []
  if (player.tags.contains('af_side_reconciled')) flags.push('§eВалкан и Серафина помирились')
  if (player.tags.contains('af_knows_lyra')) flags.push('§bИмя Лиры-00 раскрыто')
  if (player.tags.contains('af_confronted_astra')) flags.push('§cПравда предъявлена АСТРЕ')
  if (player.tags.contains('af_secret_pact')) flags.push('§aТайный союз с Кругом')
  if (flags.length > 0) {
    player.tell(Text.of(`§7• Сюжетные вехи: ${flags.join(' §8· ')}`))
  }
  player.tell(Text.of('§8========================================================'))
}

function showAfBosses(player) {
  let srv = player.server
  if (!srv) return
  let rawSlain = srv.persistentData.getString('af_slain_bosses')
  let slainSet = {}
  if (rawSlain && rawSlain.length > 0) {
    let parts = rawSlain.split(',')
    for (let i = 0; i < parts.length; i++) slainSet[parts[i]] = true
  }

  let cats = ['Twilight', 'Небеса/Моря', 'Cataclysm', 'Бездна']
  let total = Object.keys(slainSet).length
  player.tell(Text.of('§8========================================================'))
  player.tell(Text.of(`§6★ §eЗАЛ ТРОФЕЕВ: §a${total} / 30 §7уникальных боссов`))
  for (let c = 0; c < cats.length; c++) {
    let cname = cats[c]
    let entries = []
    for (let i = 0; i < AF_ALL_30_BOSSES.length; i++) {
      let b = AF_ALL_30_BOSSES[i]
      if (b.cat !== cname) continue
      entries.push(slainSet[b.id] ? `§a✔ ${b.name}` : `§7✘ ${b.name}`)
    }
    player.tell(Text.of(`§e[${cname}] §r${entries.join('§8, ')}`))
  }
  player.tell(Text.of('§8========================================================'))
}

function tryFindAndConsumeTpCurrency(player) {
  if (player.isCreative()) return 'Творческий режим (бесплатно)'
  let inv = player.inventory
  let currencies = [
    { id: 'minecraft:amethyst_shard', label: '1× Осколок аметиста' },
    { id: 'minecraft:ender_pearl', label: '1× Жемчуг Края' }
  ]
  for (let c = 0; c < currencies.length; c++) {
    for (let slot = 0; slot < inv.slots; slot++) {
      let st = inv.getStackInSlot(slot)
      if (!st.isEmpty() && String(st.id) === currencies[c].id) {
        st.shrink(1)
        return currencies[c].label
      }
    }
  }
  return null
}

function handleAfTeleportTarget(player, target) {
  let srv = player.server
  if (!srv) return

  if (!target) {
    player.tell(Text.of('§c[Эфир-Телепорт] Игрок не найден на сервере!'))
    return
  }
  if (String(target.username) === String(player.username)) {
    player.tell(Text.of('§e[Эфир-Телепорт] Вы уже находитесь рядом с собой!'))
    return
  }

  let sdata = srv.persistentData
  let tDim = String(target.level.dimension)
  if (!player.isCreative()) {
    if (tDim === 'aether:the_aether' && !sdata.getBoolean('aetherforge_act1_complete')) {
      player.tell(Text.of('§c⛔ [БАРЬЕР РАЗЛОМА] Нельзя телепортироваться в The Aether до сборки Печати I!'))
      return
    }
    if (tDim === 'deeperdarker:otherside' && !sdata.getBoolean('aetherforge_act3_complete')) {
      player.tell(Text.of('§c⛔ [БАРЬЕР РАЗЛОМА] Нельзя телепортироваться в Otherside до сборки Печати III!'))
      return
    }
  }

  let nowSec = Math.floor(Date.now() / 1000)
  let pdata = player.persistentData
  let cdUntil = Number(pdata.getLong('af_tp_cd_sec'))
  if (!player.isCreative() && nowSec < cdUntil) {
    let left = cdUntil - nowSec
    player.tell(Text.of(`§e[Эфир-Телепорт] Перезарядка канала: подождите ещё §c${left} сек.`))
    return
  }

  let paid = tryFindAndConsumeTpCurrency(player)
  if (!paid) {
    player.tell(Text.of('§c[Эфир-Телепорт] Для прыжка к другу нужен §d1× Осколок аметиста §cили §31× Жемчуг Края§c!'))
    return
  }

  pdata.putLong('af_tp_cd_sec', nowSec + 60)
  let tx = Math.floor(target.x) + 0.5
  let ty = Math.floor(target.y) + 0.1
  let tz = Math.floor(target.z) + 0.5

  srv.runCommandSilent(`execute in ${tDim} run tp ${player.username} ${tx} ${ty} ${tz}`)
  srv.runCommandSilent(`execute in ${tDim} run playsound minecraft:entity.enderman.teleport player ${player.username} ${tx} ${ty} ${tz} 0.9 1.1`)
  srv.runCommandSilent(`execute in ${tDim} run playsound minecraft:block.amethyst_block.chime player ${target.username} ${tx} ${ty} ${tz} 0.8 1.2`)

  player.tell(Text.of(`§b✦ [Эфир-Телепорт] §fВы перенеслись к §e${target.username} §7(списано: ${paid}).`))
  target.tell(Text.of(`§b✦ [Эфир-Телепорт] §e${player.username} §fтелепортировался к вам!`))
}

// 2. Регистрация команд /af и /aetherforge (доступны всем игрокам!)
ServerEvents.commandRegistry(event => {
  let Commands = event.commands
  let Arguments = event.arguments

  let buildRoot = function (rootName) {
    return Commands.literal(rootName)
      .executes(ctx => {
        let p = ctx.source.player
        if (p) showAfStatus(p)
        return 1
      })
      .then(Commands.literal('help').executes(ctx => {
        let p = ctx.source.player
        if (p) showAfHelp(p)
        return 1
      }))
      .then(Commands.literal('status').executes(ctx => {
        let p = ctx.source.player
        if (p) showAfStatus(p)
        return 1
      }))
      .then(Commands.literal('bosses').executes(ctx => {
        let p = ctx.source.player
        if (p) showAfBosses(p)
        return 1
      }))
      .then(Commands.literal('codex').executes(ctx => {
        let p = ctx.source.player
        if (!p) return 0
        p.give(Item.of('patchouli:guide_book', '{"patchouli:book":"patchouli:architect_codex"}'))
        p.tell(Text.of('§b✦ [КОДЕКС] §fВам выдан §dКодекс Архитекторов §7(новые записи открываются по мере сюжета!).'))
        return 1
      }))
      .then(Commands.literal('trophies').executes(ctx => {
        let p = ctx.source.player
        if (!p || !p.server) return 0
        let sdata = p.server.persistentData
        let pdata = p.persistentData
        let checks = [
          { flag: 'aetherforge_act1_complete',                item: 'kubejs:monument_act1', label: 'Акт I' },
          { flag: 'aetherforge_act2_complete',                item: 'kubejs:monument_act2', label: 'Акт II' },
          { flag: 'aetherforge_act3_complete',                item: 'kubejs:monument_act3', label: 'Акт III' },
          { flag: 'aetherforge_act4_complete',                item: 'kubejs:monument_act4', label: 'Акт IV' },
          { flag: 'aetherforge_ending_harmony_complete',      item: 'kubejs:monument_act5', label: 'Акт V' },
          { flag: 'aetherforge_ending_singularity_complete',  item: 'kubejs:monument_act5', label: 'Акт V' },
          { flag: 'aetherforge_ending_harmony_complete',      item: 'kubejs:monument_act6', label: 'Акт VI' },
          { flag: 'aetherforge_ending_singularity_complete',  item: 'kubejs:monument_act6', label: 'Акт VI' },
          { flag: 'aetherforge_act7_iteration_zero_unlocked', item: 'kubejs:monument_act7', label: 'Акт VII' },
          { flag: 'aetherforge_act8_eternal_monolith_complete', item: 'kubejs:monument_act8', label: 'Акт VIII' }
        ]
        let unlocked = {}
        let givenCount = 0
        for (let i = 0; i < checks.length; i++) {
          let c = checks[i]
          if (sdata.getBoolean(c.flag)) {
            unlocked[c.item] = c.label
            let mk = 'af_claimed_' + c.item.replace(':', '_')
            if (!pdata.getBoolean(mk)) {
              pdata.putBoolean(mk, true)
              p.give(Item.of(c.item, 1))
              givenCount++
            }
          }
        }
        let uCount = Object.keys(unlocked).length
        p.tell(Text.of('§8========================================================'))
        p.tell(Text.of(`§6🏛 [МУЗЕЙ ПРОГРЕССА БАЗЫ] §fОткрыто отрядом: §e${uCount} / 8 §7Монументов Актов`))
        if (givenCount > 0) {
          p.tell(Text.of(`§a✦ Выдано новых 3D-Монументов: §e${givenCount} §7(поставьте их в Зале Трофеев на базе и нажмите ПКМ для баффа!)`))
          p.server.runCommandSilent(`playsound aetherforge:secret_discovery player ${p.username} ${p.x} ${p.y} ${p.z} 0.85 1.0`)
        } else if (uCount === 0) {
          p.tell(Text.of('§7Завершите §aАкт I (Печать I: Резонатор Маны)§7, чтобы получить ваш первый светящийся 3D-Монумент!'))
        } else {
          p.tell(Text.of('§7Все открытые Монументы уже выданы! Дополнительные копии можно скрафтить в JEI с помощью Печатей (они не тратятся).'))
        }
        p.tell(Text.of('§8========================================================'))
        return 1
      }))
      .then(Commands.literal('tp')
        .then(Commands.argument('player', Arguments.PLAYER.create(event))
          .executes(ctx => {
            let p = ctx.source.player
            if (!p) return 0
            let target = Arguments.PLAYER.getResult(ctx, 'player')
            handleAfTeleportTarget(p, target)
            return 1
          })
        )
      )
  }

  event.register(buildRoot('af'))
  event.register(buildRoot('aetherforge'))
})
