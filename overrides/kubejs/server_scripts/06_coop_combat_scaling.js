// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.1 - Co-op Boss Combat Scaling, Enrage Phases,
//                                 Skill Tree Rewards & Talent Respec Scroll
// ============================================================================
// Балансирует боссов под Combat Roll + Shield Expansion + Древо Резонанса + кооп!
// • Акт I в соло остаётся дружелюбным (никакого душного хардкора на спавне!)
// • При 2+ игроках рядом (56 бл.) босс масштабируется (+45% HP, +8% урон, анти-станлок)
// • На 45% HP у боссов Актов II-VI в коопе включается телеграфируемая Фаза Ярости!
// • За победу над боссом вся команда получает очки Древа Талантов (+1 / +2)!
// • ПКМ по kubejs:talent_reset_scroll сбрасывает вложенные таланты (очки сохраняются!).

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

// 1. Адаптивное масштабирование боссов при начале боя + Фаза Ярости на 45% HP!
EntityEvents.hurt(event => {
  let entity = event.entity
  if (!entity || entity.level.isClientSide()) return

  let eid = String(entity.type)
  let bossName = getBossDisplayName(eid)
  if (!bossName) return

  let edata = entity.persistentData
  let isMajor = Boolean(AF_MAJOR_BOSSES[eid])
  let nearby = getNearbySurvivalPlayers(entity, 56)
  let partySize = Math.max(1, nearby.length)

  // А) Однократное масштабирование при вступлении в бой
  if (!edata.getBoolean('af_boss_scaled_v21')) {
    edata.putBoolean('af_boss_scaled_v21', true)
    edata.putInt('af_boss_party_size', partySize)

    let hpMult = 1.0
    let dmgMult = 1.0
    let kbBonus = 0.0

    if (partySize >= 2) {
      let extra = Math.min(partySize - 1, 5)
      hpMult = 1.0 + extra * 0.45
      dmgMult = 1.0 + Math.min(extra * 0.08, 0.32)
      kbBonus = Math.min(extra * 0.15, 0.6)
    } else if (isMajor) {
      // В соло у великих боссов Актов III-VI лёгкая компенсация +15% HP под перекаты и таланты
      hpMult = 1.15
    }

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
        if (kbBonus > 0.0) {
          let kbAttr = entity.getAttribute('minecraft:generic.knockback_resistance')
          if (kbAttr) {
            kbAttr.setBaseValue(Math.min(0.95, kbAttr.getBaseValue() + kbBonus))
          }
        }
        if (partySize >= 2) {
          let pct = Math.round((hpMult - 1.0) * 100)
          let srv = entity.server
          nearby.forEach(p => {
            p.tell(Text.of(`§6⚔ [БОЕВОЙ РЕЗОНАНС] §e${bossName} §fусилился против отряда из §b${partySize} §fигроков §7(+${pct}% HP · повышенная награда талантов!)`))
            srv.runCommandSilent(`playsound minecraft:entity.wither.spawn hostile ${p.username} ${p.x} ${p.y} ${p.z} 0.45 1.15`)
          })
        }
      } catch (err) {
        console.warn('[Aetherforge Combat] Boss scaling skipped for ' + eid + ': ' + err)
      }
    }
    return
  }

  // Б) Фаза Ярости на <45% HP (у великих боссов в коопе — телеграфируемый пик боя!)
  if (isMajor && !edata.getBoolean('af_boss_enraged_v21') && edata.getInt('af_boss_party_size') >= 2) {
    let ratio = entity.health / Math.max(1, entity.maxHealth)
    if (ratio > 0.02 && ratio <= 0.45) {
      edata.putBoolean('af_boss_enraged_v21', true)
      let srv = entity.server
      try {
        entity.potionEffects.add('minecraft:strength', 240, 0, false, true)
        entity.potionEffects.add('minecraft:speed', 240, 0, false, true)
        entity.potionEffects.add('minecraft:glowing', 240, 0, false, false)
        nearby.forEach(p => {
          p.tell(Text.of(`§c🔥 [ЯРОСТЬ БОССА] §e${bossName} §cвпадает в неистовство (12 сек)! Готовьте перекаты (§eLeft Alt§c) и щиты!`))
          srv.runCommandSilent(`playsound minecraft:entity.ender_dragon.growl hostile ${p.username} ${p.x} ${p.y} ${p.z} 0.8 0.85`)
        })
      } catch (e) {}
    }
  }
})

// 2. Награда очками Древа Резонанса за победу над боссами всей команде рядом!
EntityEvents.death(event => {
  let entity = event.entity
  if (!entity || entity.level.isClientSide()) return

  let eid = String(entity.type)
  let bossName = getBossDisplayName(eid)
  if (!bossName) return

  let srv = entity.server
  if (!srv) return

  let isMajor = Boolean(AF_MAJOR_BOSSES[eid])
  let pts = isMajor ? 2 : 1
  let nearby = getNearbySurvivalPlayers(entity, 56)
  let killer = event.source.player
  if (killer && nearby.indexOf(killer) === -1) nearby.push(killer)

  nearby.forEach(p => {
    let pdata = p.persistentData
    let killKey = 'af_skill_boss_' + eid.replace(':', '_')
    let alreadyRewarded = pdata.getBoolean(killKey)
    if (!alreadyRewarded) {
      pdata.putBoolean(killKey, true)
      srv.runCommandSilent(`puffish_skills points add ${p.username} aetherforge:resonance ${pts}`)
      p.tell(Text.of(`§d✦ [ДРЕВО РЕЗОНАНСА] §fПобеда над §e${bossName}§f принесла вам §a+${pts} ${pts === 1 ? 'очко' : 'очка'} талантов§f! Нажмите §eU§f.`))
      srv.runCommandSilent(`playsound minecraft:ui.toast.challenge_complete player ${p.username} ${p.x} ${p.y} ${p.z} 0.65 1.15`)
    } else {
      // Повторные киллы босса дают приятный буст опыта в Древо Талантов (без бесконечного фарма очков)
      let xpAdd = isMajor ? 80 : 40
      srv.runCommandSilent(`puffish_skills experience add ${p.username} aetherforge:resonance ${xpAdd}`)
      p.tell(Text.of(`§d✦ [ДРЕВО РЕЗОНАНСА] §7Повторная победа над ${bossName}: §a+${xpAdd} опыта талантов§7.`))
    }
  })
})

// 3. «Второе дыхание» в бою: при спасении от гибели / поднятии друга через PlayerRevive
// (когда у игрока остаётся <= 3 HP в бою — короткий защитный импульс раз в 90 сек,
// чтобы босс не добивал мгновенно после поднятия союзником!)
PlayerEvents.tick(event => {
  let p = event.player
  if (!p || p.level.isClientSide() || p.age % 20 !== 0) return
  if (!p.isAlive() || p.isCreative() || p.isSpectator()) return

  let pdata = p.persistentData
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
    }
  }
})

// 4. ПКМ по Свитку Перековки Талантов -> полный возврат очков Древа Резонанса!
ItemEvents.rightClicked('kubejs:talent_reset_scroll', event => {
  let p = event.player
  if (!p || p.level.isClientSide()) return
  let srv = p.server
  if (!srv) return

  srv.runCommandSilent(`puffish_skills skills reset ${p.username} aetherforge:resonance`)
  srv.runCommandSilent(`playsound minecraft:block.amethyst_block.chime player ${p.username} ${p.x} ${p.y} ${p.z} 1.0 1.2`)
  if (!p.isCreative()) {
    event.item.shrink(1)
  }
  p.tell(Text.of('§d✦ [ПЕРЕКОВКА ТАЛАНТОВ] §fВсе узлы §dДрева Резонанса §fсброшены, очки полностью возвращены! Нажмите §eU§f для нового билда.'))
})
