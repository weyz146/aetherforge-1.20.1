// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.2 - Co-op Boss Combat Scaling, Enrage Phases,
//                                 5-Sphere Skill Progression & Talent Respec
// ============================================================================
// Балансирует боссов под Combat Roll + Shield Expansion + 5 Сфер Развития + кооп!
// • Акт I в соло остаётся дружелюбным (никакого душного хардкора на спавне!)
// • При 2+ игроках рядом (56 бл.) босс масштабируется (+45% HP, +8% урон, анти-станлок)
// • На 45% HP у великих боссов в коопе включается телеграфируемая Фаза Ярости!
// • За победу над боссом команда получает очки в 5 Сфер Развития (U)!
// • Кросс-модовые XP-триггеры для всех 5 сфер (магия, инженерия, путешествия, очаг)
//   с анти-спам лимитами, чтобы нельзя было абузить крафтом палок!
// • ПКМ по kubejs:talent_reset_scroll сбрасывает ВСЕ 5 сфер с полным возвратом очков!

let AF_SKILL_SPHERES = ['combat', 'arcana', 'engineering', 'explorer', 'hearth']

let AF_MAJOR_BOSSES = {
  'cataclysm:netherite_monstrosity': 'Незеритовое Чудовище',
  'cataclysm:ignis': 'Игнис',
  'cataclysm:ancient_remnant': 'Древний Останок',
  'cataclysm:the_leviathan': 'Левиафан',
  'cataclysm:the_harbinger': 'Предвестник',
  'cataclysm:maledictus': 'Маледиктус',
  'cataclysm:ender_guardian': 'Страж Края',
  'botania:doppleganger': 'Страж Гайи',
  'minecraft:warden': 'Хранитель (Warden)',
  'minecraft:ender_dragon': 'Дракон Края',
  'bosses_of_mass_destruction:obsidilith': 'Обсидилит',
  'bosses_of_mass_destruction:gauntlet': 'Перчатка Незера',
  'bosses_of_mass_destruction:void_blossom': 'Цветок Пустоты',
  'bosses_of_mass_destruction:lich': 'Ночной Лич',
  'aether:sun_spirit': 'Дух Солнца',
  'twilightforest:snow_queen': 'Снежная Королева',
  'twilightforest:ur_ghast': 'Ур-Гаст',
  'undergarden:forgotten_guardian': 'Забытый Страж'
}

let AF_STANDARD_BOSSES = {
  'twilightforest:naga': 'Нага',
  'twilightforest:lich': 'Сумеречный Лич',
  'twilightforest:minoshroom': 'Миногриб',
  'twilightforest:hydra': 'Гидра',
  'twilightforest:knight_phantom': 'Рыцарь-Фантом',
  'twilightforest:alpha_yeti': 'Альфа-Йети',
  'aether:slider': 'Слайдер',
  'aether:valkyrie_queen': 'Королева Валькирий',
  'mowziesmobs:ferrous_wroughtnaut': 'Рыцарь-Автомат',
  'mowziesmobs:umvuthi': 'Умвути',
  'mowziesmobs:frostmaw': 'Морозный Зев',
  'aquamirae:captain_cornelia': 'Капитан Корнелия'
}

function getBossDisplayName(eid) {
  if (AF_MAJOR_BOSSES[eid]) return AF_MAJOR_BOSSES[eid]
  if (AF_STANDARD_BOSSES[eid]) return AF_STANDARD_BOSSES[eid]
  return null
}

function getNearbySurvivalPlayers(entity, radius) {
  let srv = entity.server
  if (!srv) return []
  let dim = String(entity.level.dimension)
  let r2 = radius * radius
  let out = []
  srv.players.forEach(p => {
    if (!p.isAlive() || p.isSpectator() || p.isCreative()) return
    if (String(p.level.dimension) !== dim) return
    let dx = p.x - entity.x
    let dy = p.y - entity.y
    let dz = p.z - entity.z
    if (dx * dx + dy * dy + dz * dz <= r2) {
      out.push(p)
    }
  })
  return out
}

// Безопасная выдача опыта в сферу с анти-спам кулдауном (сек) на категорию
function grantSphereXpCapped(player, sphere, xpAmount, cooldownSec) {
  if (!player || player.level.isClientSide() || player.isCreative() || player.isSpectator()) return
  let srv = player.server
  if (!srv) return
  let pdata = player.persistentData
  let nowSec = Math.floor(Date.now() / 1000)
  let cdKey = 'af_xpcd_' + sphere
  let nextAllowed = Number(pdata.getLong(cdKey))
  if (nowSec < nextAllowed) return
  pdata.putLong(cdKey, nowSec + cooldownSec)
  srv.runCommandSilent(`puffish_skills experience add ${player.username} aetherforge:${sphere} ${xpAmount}`)
}

let AF_BOSS_TIERS = {
  // Акт I — дружелюбный вход (без ваншотов!)
  'twilightforest:naga': 1,
  'twilightforest:lich': 1,
  'twilightforest:minoshroom': 1,
  'mowziesmobs:ferrous_wroughtnaut': 1,
  'mowziesmobs:umvuthi': 1,
  // Акт II — Небеса, Незер и моря
  'twilightforest:hydra': 2,
  'twilightforest:knight_phantom': 2,
  'twilightforest:alpha_yeti': 2,
  'twilightforest:ur_ghast': 2,
  'twilightforest:snow_queen': 2,
  'aether:slider': 2,
  'aether:valkyrie_queen': 2,
  'aether:sun_spirit': 2,
  'mowziesmobs:frostmaw': 2,
  'aquamirae:captain_cornelia': 2,
  'cataclysm:netherite_monstrosity': 2,
  'bosses_of_mass_destruction:gauntlet': 2,
  // Акт III–IV — Глубины, Подсад, Изнанка и Край
  'bosses_of_mass_destruction:lich': 3,
  'bosses_of_mass_destruction:void_blossom': 3,
  'bosses_of_mass_destruction:obsidilith': 3,
  'undergarden:forgotten_guardian': 3,
  'minecraft:warden': 3,
  'minecraft:ender_dragon': 3,
  // Акт IV–VII — Пантеон Титанов Катаклизма и Страж Гайи
  'cataclysm:ignis': 4,
  'cataclysm:ancient_remnant': 4,
  'cataclysm:the_leviathan': 4,
  'cataclysm:the_harbinger': 4,
  'cataclysm:maledictus': 4,
  'cataclysm:ender_guardian': 4,
  'botania:doppleganger': 4
}

// 1. Актово-линейное масштабирование боссов + Двухфазовая хореография (70% Эгида / 45% Ярость)!
EntityEvents.hurt(event => {
  let entity = event.entity
  if (!entity || entity.level.isClientSide()) return

  let eid = String(entity.type)
  let bossName = getBossDisplayName(eid)
  if (!bossName) return

  let edata = entity.persistentData
  let isMajor = Boolean(AF_MAJOR_BOSSES[eid])
  let tier = AF_BOSS_TIERS[eid] || (isMajor ? 3 : 1)
  let nearby = getNearbySurvivalPlayers(entity, 56)
  let partySize = Math.max(1, nearby.length)

  if (!edata.getBoolean('af_boss_scaled_v21')) {
    edata.putBoolean('af_boss_scaled_v21', true)
    edata.putInt('af_boss_party_size', partySize)

    let baseSoloHp  = tier === 4 ? 1.65 : (tier === 3 ? 1.45 : (tier === 2 ? 1.25 : 1.05))
    let baseSoloDmg = tier === 4 ? 1.18 : (tier === 3 ? 1.15 : (tier === 2 ? 1.10 : 1.00))
    let perMateHp   = tier === 4 ? 0.55 : (tier === 3 ? 0.50 : (tier === 2 ? 0.45 : 0.40))
    let toughBonus  = tier === 4 ? 6.0  : (tier === 3 ? 4.0  : (tier === 2 ? 2.0  : 0.0))

    let extra = Math.min(Math.max(0, partySize - 1), 5)
    let hpMult = baseSoloHp + extra * perMateHp
    let dmgMult = baseSoloDmg + Math.min(extra * 0.08, 0.32)
    let kbBonus = Math.min((tier >= 3 ? 0.25 : 0.0) + extra * 0.14, 0.85)

    if (hpMult > 1.01) {
      try {
        let curMaxHp = entity.maxHealth
        let newMaxHp = Math.round(curMaxHp * hpMult)
        let hpAttr = entity.getAttribute('minecraft:generic.max_health')
        if (hpAttr) {
          hpAttr.setBaseValue(newMaxHp)
          entity.health = newMaxHp
        }
        if (dmgMult > 1.01) {
          let dmgAttr = entity.getAttribute('minecraft:generic.attack_damage')
          if (dmgAttr) {
            dmgAttr.setBaseValue(dmgAttr.getBaseValue() * dmgMult)
          }
        }
        if (toughBonus > 0.0) {
          let toughAttr = entity.getAttribute('minecraft:generic.armor_toughness')
          if (toughAttr) {
            toughAttr.setBaseValue(toughAttr.getBaseValue() + toughBonus)
          }
        }
        if (kbBonus > 0.0) {
          let kbAttr = entity.getAttribute('minecraft:generic.knockback_resistance')
          if (kbAttr) {
            kbAttr.setBaseValue(Math.min(0.95, kbAttr.getBaseValue() + kbBonus))
          }
        }
        let srv = entity.server
        if (partySize >= 2) {
          let pct = Math.round((hpMult - 1.0) * 100)
          nearby.forEach(p => {
            p.tell(Text.of(`§6⚔ [БОЕВОЙ РЕЗОНАНС · Тир ${tier}] §e${bossName} §fусилился против отряда из §b${partySize} §fигроков §7(+${pct}% HP · повышенная награда талантов!)`))
            srv.runCommandSilent(`playsound minecraft:entity.wither.spawn hostile ${p.username} ${p.x} ${p.y} ${p.z} 0.45 1.15`)
          })
        } else if (tier >= 3) {
          nearby.forEach(p => {
            p.tell(Text.of(`§5⚔ [ТИТАН РАЗЛОМА] §e${bossName} §7пробуждает эгиду (Акт ${tier === 4 ? 'IV–VII' : 'III–IV'}): готовьте перекаты (§eLeft Alt§7) и щит!`))
          })
        }
      } catch (err) {
        console.warn('[Aetherforge Combat] Boss scaling skipped for ' + eid + ': ' + err)
      }
    }
    return
  }

  // Фаза 1 (70% HP у титанов Тир 3–4): кратковременная Эгида Разлома (ритмичная передышка босса!)
  if (tier >= 3 && !edata.getBoolean('af_boss_aegis_v32')) {
    let ratioA = entity.health / Math.max(1, entity.maxHealth)
    if (ratioA > 0.46 && ratioA <= 0.70) {
      edata.putBoolean('af_boss_aegis_v32', true)
      let srv = entity.server
      try {
        entity.potionEffects.add('minecraft:resistance', 120, 0, false, true)
        nearby.forEach(p => {
          p.tell(Text.of(`§d◈ [ЭГИДА РАЗЛОМА] §e${bossName} §fукрывается барьером на 6 сек — держите дистанцию!`))
          srv.runCommandSilent(`playsound aetherforge:cinematic_dimension hostile ${p.username} ${p.x} ${p.y} ${p.z} 0.75 1.05`)
        })
      } catch (e) {}
    }
  }

  // Фаза 2 (45% HP у великих боссов): Фаза Ярости с авторским горном и тряской камеры!
  if (isMajor && !edata.getBoolean('af_boss_enraged_v21')) {
    let ratio = entity.health / Math.max(1, entity.maxHealth)
    if (ratio > 0.02 && ratio <= 0.45) {
      edata.putBoolean('af_boss_enraged_v21', true)
      let srv = entity.server
      let isCoop = edata.getInt('af_boss_party_size') >= 2
      try {
        if (isCoop) {
          entity.potionEffects.add('minecraft:strength', 240, 0, false, true)
          entity.potionEffects.add('minecraft:speed', 240, 0, false, true)
        } else {
          entity.potionEffects.add('minecraft:speed', 160, 0, false, true)
          entity.potionEffects.add('minecraft:resistance', 140, 0, false, true)
        }
        entity.potionEffects.add('minecraft:glowing', 240, 0, false, false)
        nearby.forEach(p => {
          p.tell(Text.of(`§c🔥 [ЯРОСТЬ БОССА] §e${bossName} §cвпадает в неистовство! Готовьте перекаты (§eLeft Alt§c) и щиты!`))
          srv.runCommandSilent(`playsound aetherforge:cinematic_boss_enrage hostile ${p.username} ${p.x} ${p.y} ${p.z} 0.95 1.0`)
          srv.runCommandSilent(`afcinematic banner ${p.username} crimson 80 2.4 false ✦ ФАЗА ЯРОСТИ ✦|${bossName} высвобождает силу Разлома!`)
        })
      } catch (e) {}
    }
  }
})

// 2. Награда очками 5 Сфер Развития за победу над боссами всей команде рядом!
EntityEvents.death(event => {
  let entity = event.entity
  if (!entity || entity.level.isClientSide()) return

  let eid = String(entity.type)
  let bossName = getBossDisplayName(eid)
  if (!bossName) return

  let srv = entity.server
  if (!srv) return

  let isMajor = Boolean(AF_MAJOR_BOSSES[eid])
  let nearby = getNearbySurvivalPlayers(entity, 56)
  let killer = event.source.player
  if (killer && nearby.indexOf(killer) === -1) nearby.push(killer)

  nearby.forEach(p => {
    let pdata = p.persistentData
    let killKey = 'af_skill_boss_v22_' + eid.replace(':', '_')
    let alreadyRewarded = pdata.getBoolean(killKey)
    if (!alreadyRewarded) {
      pdata.putBoolean(killKey, true)
      srv.runCommandSilent(`puffish_skills points add ${p.username} aetherforge:combat 1`)
      if (isMajor) {
        srv.runCommandSilent(`puffish_skills points add ${p.username} aetherforge:arcana 1`)
        srv.runCommandSilent(`puffish_skills experience add ${p.username} aetherforge:explorer 45`)
        p.tell(Text.of(`§d✦ [СФЕРЫ РАЗВИТИЯ] §fПобеда над §e${bossName}§f принесла: §c+1 Боевое§f, §d+1 Аркана §fи §b+45 XP Путешествий§f! Нажмите §eU§f.`))
      } else {
        srv.runCommandSilent(`puffish_skills experience add ${p.username} aetherforge:explorer 30`)
        p.tell(Text.of(`§d✦ [СФЕРЫ РАЗВИТИЯ] §fПобеда над §e${bossName}§f принесла: §c+1 Боевое Мастерство §fи §b+30 XP Путешествий§f! Нажмите §eU§f.`))
      }
      if (isMajor) {
        srv.runCommandSilent(`playsound aetherforge:cinematic_victory player ${p.username} ${p.x} ${p.y} ${p.z} 0.9 1.0`)
        srv.runCommandSilent(`afcinematic banner ${p.username} gold 90 1.0 true ✦ СТРАЖ ПОВЕРЖЕН ✦|${bossName} пал перед отрядом Архитекторов`)
      } else {
        srv.runCommandSilent(`playsound minecraft:ui.toast.challenge_complete player ${p.username} ${p.x} ${p.y} ${p.z} 0.65 1.15`)
      }
    } else {
      let xpAdd = isMajor ? 70 : 35
      srv.runCommandSilent(`puffish_skills experience add ${p.username} aetherforge:combat ${xpAdd}`)
      if (isMajor) {
        srv.runCommandSilent(`puffish_skills experience add ${p.username} aetherforge:arcana 40`)
      }
      p.tell(Text.of(`§d✦ [СФЕРЫ РАЗВИТИЯ] §7Повторная победа над ${bossName}: §a+${xpAdd} боевого опыта§7.`))
    }
  })
})

// 3. Кросс-сферный опыт за крафт (Инженерия / Аркана / Очаг) с анти-спам лимитом!
ItemEvents.crafted(event => {
  let p = event.player
  if (!p || p.level.isClientSide()) return
  let itemId = String(event.item.id)
  let ns = itemId.split(':')[0]

  // Инженерия: Create, Thermal, Mekanism, AE2, Applied addons, Steam/Kinetics
  if (ns === 'create' || ns === 'createaddition' || ns === 'thermal' || ns === 'mekanism' ||
      ns === 'mekanismgenerators' || ns === 'ae2' || ns === 'ae2wtlib' || ns === 'appbot' ||
      ns === 'appmek' || ns === 'arseng' || ns === 'sophisticatedbackpacks' || ns === 'sophisticatedstorage') {
    grantSphereXpCapped(p, 'engineering', 12, 4)
    return
  }

  // Аркана: Iron's Spellbooks, Ars Nouveau, Botania, Forbidden & Arcanus, Apotheosis
  if (ns === 'irons_spellbooks' || ns === 'ars_nouveau' ||
      ns === 'ars_creo' || ns === 'botania' || ns === 'forbidden_arcanus' || ns === 'apotheosis') {
    grantSphereXpCapped(p, 'arcana', 14, 4)
    return
  }

  // Очаг и Алхимия: Farmer's Delight, Nether's Delight, зелья, пироги/супы
  if (ns === 'farmersdelight' || ns === 'nethersdelight') {
    grantSphereXpCapped(p, 'hearth', 16, 4)
    return
  }
})

// 4. Кросс-сферный опыт для Путешественника (новые измерения + достижения) и Очага (сбор урожая)!
PlayerEvents.advancement(event => {
  let p = event.player
  if (!p || p.level.isClientSide()) return
  let advId = String(event.advancement.id)
  if (advId.indexOf(':recipes/') !== -1) return
  grantSphereXpCapped(p, 'explorer', 22, 3)
})

BlockEvents.broken(event => {
  let p = event.player
  if (!p || p.level.isClientSide()) return
  let b = event.block
  if (!b) return
  let bid = String(b.id)
  if (b.hasTag('minecraft:crops') || bid === 'minecraft:nether_wart' || bid === 'minecraft:sweet_berry_bush' ||
      bid.indexOf('farmersdelight:') === 0 && (bid.indexOf('crop') !== -1 || bid.indexOf('tomato') !== -1 || bid.indexOf('cabbage') !== -1 || bid.indexOf('onion') !== -1 || bid.indexOf('rice') !== -1)) {
    grantSphereXpCapped(p, 'hearth', 8, 3)
  }
})

// 5. Периодический тик: Второе дыхание + первое посещение нового измерения (+1 очко Путешественника!)
PlayerEvents.tick(event => {
  let p = event.player
  if (!p || p.level.isClientSide() || p.age % 20 !== 0) return
  if (!p.isAlive() || p.isCreative() || p.isSpectator()) return

  let pdata = p.persistentData

  // А) Проверка нового измерения -> +1 очко Путешественника за каждое измерение (1 раз)!
  let dimId = String(p.level.dimension)
  if (dimId !== 'minecraft:overworld') {
    let dimKey = 'af_exp_dim_' + dimId.replace(/[^a-z0-9_]/g, '_')
    if (!pdata.getBoolean(dimKey)) {
      pdata.putBoolean(dimKey, true)
      let srv = p.server
      if (srv) {
        let dimRuNames = {
          'twilightforest:twilight_forest': 'Сумеречный Лес',
          'minecraft:the_nether': 'Незер',
          'aether:the_aether': 'Небесный Эфир',
          'undergarden:undergarden': 'Подземный Сад',
          'deeperdarker:otherside': 'Изнанка (Otherside)',
          'minecraft:the_end': 'Край',
          'irons_spellbooks:pocket_dimension': 'Карманное Измерение Арканы'
        }
        let dimLabel = dimRuNames[dimId] || (dimId.indexOf('spatial_storage') !== -1 ? 'Пространственное Хранилище AE2' : dimId)
        srv.runCommandSilent(`puffish_skills points add ${p.username} aetherforge:explorer 1`)
        p.tell(Text.of(`§b🧭 [ПУТЕШЕСТВЕННИК] §fВы открыли новое измерение (§e${dimLabel}§f) — получено §a+1 очко Сферы Путешественника§f! Нажмите §eU§f.`))
        srv.runCommandSilent(`playsound minecraft:ui.toast.challenge_complete player ${p.username} ${p.x} ${p.y} ${p.z} 0.55 1.25`)
      }
    }
  }

  // Б) «Второе дыхание» в бою: при спасении от гибели / поднятии друга через PlayerRevive
  let wasLow = pdata.getBoolean('af_was_critical')
  if (p.health <= 2.5) {
    pdata.putBoolean('af_was_critical', true)
  } else if (wasLow && p.health > 2.5) {
    pdata.putBoolean('af_was_critical', false)
    let nowSec = Math.floor(Date.now() / 1000)
    let cdUntil = Number(pdata.getLong('af_second_wind_cd'))
    if (nowSec >= cdUntil) {
      pdata.putLong('af_second_wind_cd', nowSec + 90)
      p.potionEffects.add('minecraft:resistance', 240, 1, false, true)
      p.potionEffects.add('minecraft:regeneration', 200, 1, false, true)
      p.potionEffects.add('minecraft:speed', 200, 0, false, true)
      p.tell(Text.of('§a✦ [ВТОРОЕ ДЫХАНИЕ] §fВы вырвались из лап смерти — §bСопротивление II + Регенерация II + Скорость §fна 10 сек!'))
      if (p.server) {
        p.server.runCommandSilent(`afcinematic shake ${p.username} emerald 40 0.45`)
      }
      // Секретная хроника #1: первый раз выжил на волоске («Второе дыхание»)!
      if (global.afQueueSecretDialog && !pdata.getBoolean('af_seen_x01')) {
        global.afQueueSecretDialog(
          p,
          'x01_secret_second_wind',
          'af_seen_x01',
          'Валкан и Серафина (Секрет!)',
          'Вы вырвались из лап смерти на последнем сердце — команда в восторге!'
        )
      }
    }
  }
})

// 6. ПКМ по Свитку Перековки Талантов -> полный возврат очков ВСЕХ 5 СФЕР!
ItemEvents.rightClicked('kubejs:talent_reset_scroll', event => {
  let p = event.player
  if (!p || p.level.isClientSide()) return
  let srv = p.server
  if (!srv) return

  for (let i = 0; i < AF_SKILL_SPHERES.length; i++) {
    srv.runCommandSilent(`puffish_skills skills reset ${p.username} aetherforge:${AF_SKILL_SPHERES[i]}`)
  }
  srv.runCommandSilent(`playsound minecraft:block.amethyst_block.chime player ${p.username} ${p.x} ${p.y} ${p.z} 1.0 1.2`)
  if (!p.isCreative()) {
    event.item.shrink(1)
  }
  p.tell(Text.of('§d✦ [ПЕРЕКОВКА ТАЛАНТОВ] §fВсе 5 Сфер Развития сброшены, очки полностью возвращены! Нажмите §eU§f для нового билда.'))
})
