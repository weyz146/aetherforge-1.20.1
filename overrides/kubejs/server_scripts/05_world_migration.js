// ============================================================================
// AETHERFORGE: RIFT LEGACY - Save-Safe World & Story Migration Engine
// ============================================================================
// Позволяет обновлять сборку (новые главы сюжета, побочные хроники, квесты,
// Кодекс, баланс и рецепты) ПРЯМО В СУЩЕСТВУЮЩЕМ МИРЕ без вайпа и потери прогресса!
//
// Как добавлять новые обновления (например, v2.1 = schema 210):
//   1. Поднять AF_SCHEMA_VERSION (200 -> 210)
//   2. Добавить блок `if (prevVer < 210) { ... }` для выдачи новых предметов /
//      синхронизации тегов / запуска новых сюжетных вех для тех, кто уже перерос Акт!

let AF_SCHEMA_VERSION = 200
let AF_SCHEMA_LABEL = 'v2.0.0 — Завет Разлома (Director\'s Cut)'

// Синхронизация тегов игрока из persistentData -> vanilla tags (чтобы visibility_command
// в новых/обновлённых VNDialog-сценах всегда видел прошлый прогресс после обновления!)
let AF_SYNC_STORY_TAGS = [
  'af_seen_d01', 'af_seen_d02', 'af_seen_d03', 'af_seen_d04', 'af_seen_d06',
  'af_seen_d07', 'af_seen_d08', 'af_seen_d09', 'af_seen_d10', 'af_seen_d11',
  'af_seen_d13', 'af_seen_d15', 'af_seen_d16', 'af_seen_d17', 'af_seen_d18',
  'af_seen_d19', 'af_seen_d21', 'af_seen_d22', 'af_seen_d23', 'af_seen_d24',
  'af_seen_d25', 'af_seen_d26', 'af_seen_d27', 'af_seen_d28', 'af_seen_d29',
  'af_seen_d31', 'af_seen_d32', 'af_seen_d33', 'af_seen_d34', 'af_seen_d35',
  'af_seen_d36', 'af_seen_d37', 'af_seen_d38', 'af_seen_d39', 'af_seen_d40',
  'af_seen_d41', 'af_seen_d42', 'af_seen_d43', 'af_seen_d44', 'af_seen_d45',
  'af_met_veylan', 'af_met_seraphina', 'af_met_valkan', 'af_met_kai', 'af_met_echo6',
  'af_seen_s01', 'af_seen_s02', 'af_seen_s03', 'af_seen_s04', 'af_seen_s05', 'af_seen_s06', 'af_seen_s07'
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
    player.tell(Text.of('§7• Новые сцены, «Привалы» Эфирофона и главы Кодекса уже активны.'))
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
