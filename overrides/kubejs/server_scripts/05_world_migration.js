// ============================================================================
// AETHERFORGE: RIFT LEGACY - Save-Safe World & Story Migration Engine
// ============================================================================
// Позволяет обновлять сборку (новые главы сюжета, побочные хроники, квесты,
// Кодекс, баланс, UI и 5 Сфер Развития) ПРЯМО В СУЩЕСТВУЮЩЕМ МИРЕ без вайпа!

let AF_SCHEMA_VERSION = 330
let AF_SCHEMA_LABEL = 'v3.3.0 — Зал Славы Архитекторов'

let AF_SYNC_STORY_TAGS = [
  'af_seen_d01', 'af_seen_d02', 'af_seen_d03', 'af_seen_d04', 'af_seen_d06',
  'af_seen_d07', 'af_seen_d08', 'af_seen_d09', 'af_seen_d10', 'af_seen_d11',
  'af_seen_d13', 'af_seen_d15', 'af_seen_d16', 'af_seen_d17', 'af_seen_d18',
  'af_seen_d19', 'af_seen_d21', 'af_seen_d22', 'af_seen_d23', 'af_seen_d24',
  'af_seen_d25', 'af_seen_d26', 'af_seen_d27', 'af_seen_d28', 'af_seen_d29',
  'af_seen_d31', 'af_seen_d32', 'af_seen_d33', 'af_seen_d34', 'af_seen_d35',
  'af_seen_d36', 'af_seen_d37', 'af_seen_d38', 'af_seen_d39', 'af_seen_d40',
  'af_seen_d41', 'af_seen_d42', 'af_seen_d43', 'af_seen_d44', 'af_seen_d45',
  'af_seen_d46', 'af_seen_d47', 'af_seen_d48', 'af_seen_d49', 'af_seen_d50',
  'af_seen_d51', 'af_seen_d52', 'af_seen_d53', 'af_seen_d54', 'af_seen_d55',
  'af_met_veylan', 'af_met_seraphina', 'af_met_valkan', 'af_met_kai', 'af_met_echo6',
  'af_seen_s01', 'af_seen_s02', 'af_seen_s03', 'af_seen_s04', 'af_seen_s05', 'af_seen_s06', 'af_seen_s07',
  'af_seen_s08', 'af_seen_s09', 'af_seen_s10', 'af_seen_s11', 'af_seen_s12',
  'af_seen_x01', 'af_seen_x02', 'af_seen_x03', 'af_seen_x04'
]

PlayerEvents.loggedIn(event => {
  let player = event.player
  if (!player || player.level.isClientSide()) return

  let pdata = player.persistentData
  let prevVer = Number(pdata.getInt('af_player_schema'))

  // 1. Всегда гарантируем, что старые флаги persistentData отражены в ванильных тегах VNDialog
  for (let i = 0; i < AF_SYNC_STORY_TAGS.length; i++) {
    let t = AF_SYNC_STORY_TAGS[i]
    if (pdata.getBoolean(t) && !player.tags.contains(t)) {
      player.tags.add(t)
    }
  }

  // 2. Если игрок зашёл в мир после обновления сборки — мягко мигрируем без вайпа!
  if (prevVer > 0 && prevVer < AF_SCHEMA_VERSION) {
    player.tell(Text.of('§8========================================================'))
    player.tell(Text.of(`§a✦ [ОБНОВЛЕНИЕ МИРА] §fСборка обновлена до §e${AF_SCHEMA_LABEL}`))
    player.tell(Text.of('§7• Весь прогресс квестов, постройки, инвентарь и сюжетные выборы §aсохранены§7!'))

    if (prevVer < 220 && !pdata.getBoolean('af_v220_5spheres_migrated')) {
      player.tell(Text.of('§d• Новинки v2.2: §fЕдиный интерфейс «Мистическая Аркана» (Minecraft + AE2 + JEI + Heracles + Jade + рюкзаки), чёткий пиксельный кириллический шрифт, §aполная русская локализация §fи §e5 Сфер Развития персонажа (клавиша U)§f!'))
      let srvMig = player.server
      if (srvMig) {
        // Стартовый подарок + честная компенсация за переход со старого древа resonance на 5 отдельных сфер!
        let rawBosses = srvMig.persistentData.getString('af_slain_bosses')
        let bossCount = (rawBosses && rawBosses.length > 0) ? rawBosses.split(',').length : 0
        let combatPts = Math.min(2 + bossCount, 12)
        let arcanaPts = Math.min(1 + Math.floor(bossCount / 2), 8)
        srvMig.runCommandSilent(`puffish_skills points add ${player.username} aetherforge:combat ${combatPts}`)
        srvMig.runCommandSilent(`puffish_skills points add ${player.username} aetherforge:arcana ${arcanaPts}`)
        srvMig.runCommandSilent(`puffish_skills points add ${player.username} aetherforge:engineering 2`)
        srvMig.runCommandSilent(`puffish_skills points add ${player.username} aetherforge:explorer 2`)
        srvMig.runCommandSilent(`puffish_skills points add ${player.username} aetherforge:hearth 2`)
        player.tell(Text.of(`§e★ [5 СФЕР РАЗВИТИЯ] §fНачислены очки миграции: §c+${combatPts} Боевое§f, §d+${arcanaPts} Аркана§f, §6+2 Инженерия§f, §b+2 Путешествия§f, §e+2 Очаг§f! Откройте меню §eU§f.`))
      }
      pdata.putBoolean('af_v220_5spheres_migrated', true)
    }

    if (prevVer < 222) {
      player.tell(Text.of('§d• Новинка v2.2.2: §fШрифт §ePhilosopher §fво всей сборке (вайб Genshin Impact), §d110 орнаментальных GUI-текстур§f (филиграни, HUD, хотбар) и §b12 анимированных артефактов§f!'))
    }

    if (prevVer < 300 && !pdata.getBoolean('af_v300_ascension_gift')) {
      player.tell(Text.of('§6✦ КРУПНОЕ ОБНОВЛЕНИЕ v3.0.0 «Вечные Архитекторы» (100% Save-Safe):'))
      player.tell(Text.of('§7  • §dАкты VII–VIII§f («Протокол Омега» и «Вечные Архитекторы»): §e+36 квестов (372 всего)§f, §b+15 сцен Эфирофона (78 всего)§f, §6+8 анимированных артефактов §fи §a6 глав Кодекса§f!'))
      player.tell(Text.of('§7  • §eВторой Круг «Вознесение» (клавиша U)§f: §d+45 эндгейм-талантов §fво всех 5 Сферах (§a140 всего§f, ваши прежние узлы не затронуты!).'))
      let srv300 = player.server
      if (srv300) {
        srv300.runCommandSilent(`puffish_skills points add ${player.username} aetherforge:combat 1`)
        srv300.runCommandSilent(`puffish_skills points add ${player.username} aetherforge:arcana 1`)
        srv300.runCommandSilent(`puffish_skills points add ${player.username} aetherforge:engineering 1`)
        srv300.runCommandSilent(`puffish_skills points add ${player.username} aetherforge:explorer 1`)
        srv300.runCommandSilent(`puffish_skills points add ${player.username} aetherforge:hearth 1`)
        player.tell(Text.of('§a★ Подарок обновления v3.0.0: §fначислено §e+1 очко в каждую из 5 Сфер Развития§f!'))
      }
      pdata.putBoolean('af_v300_ascension_gift', true)
    }

    if (prevVer < 310) {
      player.tell(Text.of('§d✦ Новинка v3.1.0 «Созвездие Архитекторов»: §f5 Сфер Развития (§eU§f) развёрнуты в полноценные §bтрёхкрылые созвездия (140 узлов)§f с улучшенной кривой XP, расширены финал Акта VIII, побочки §a#8–#12 §fи привальные беседы со всеми союзниками!'))
    }

    if (prevVer < 320) {
      player.tell(Text.of('§6✦ Новинка v3.2.0 «Симфония Разлома»: §fзвёздные фоны и резные рамки созвездий (§eU§f), §b6 авторских стерео-звуков кинематографии§f, §cактовый баланс боссов и Apotheosis§f, §d4 секретные хроники §fи альтернативные техно/маг-пути Актов VII–VIII!'))
    }

    if (prevVer < 330) {
      player.tell(Text.of('§6🏛 Новинка v3.3.0 «Зал Славы Архитекторов»: §fпоявился §eКомандный Музей Прогресса §f— §b8 светящихся 3D-Монументов Актов I–VIII §fс баффами базы по ПКМ! Введите §e/af trophies§f, чтобы забрать уже открытые командой Монументы!'))
    }

    player.tell(Text.of('§8========================================================'))
  }

  if (prevVer !== AF_SCHEMA_VERSION) {
    pdata.putInt('af_player_schema', AF_SCHEMA_VERSION)
  }

  // 3. Обновляем серверную метку версии мира
  let srv = player.server
  if (srv) {
    let sdata = srv.persistentData
    if (Number(sdata.getInt('af_world_schema')) !== AF_SCHEMA_VERSION) {
      sdata.putInt('af_world_schema', AF_SCHEMA_VERSION)
    }
  }
})
