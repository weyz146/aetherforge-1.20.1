// ============================================================================
// AETHERFORGE: RIFT LEGACY v3.3 - Team Trophy Hall (8 3D Glowing Act Monuments)
// ============================================================================
// Регистрирует 8 светящихся 3D-Монументов (постаментов с парящими кристаллами),
// которые команда ставит в общей гостиной / Музее Прогресса на своей базе!
// Каждый Монумент взрывоустойчив (resistance 1200), светится и при ПКМ выдаёт
// летописную табличку Акта и командный бафф «Благословение Музея» на 5 минут!

StartupEvents.registry('block', event => {
  let acts = [
    { id: 'monument_act1', name: '§e✦ Монумент Акта I: Латунный Завет',        light: 0.75, rarity: 'uncommon' },
    { id: 'monument_act2', name: '§6✦ Монумент Акта II: Сломанные Крылья',      light: 0.80, rarity: 'rare' },
    { id: 'monument_act3', name: '§b✦ Монумент Акта III: Архивы Подземелий',    light: 0.85, rarity: 'rare' },
    { id: 'monument_act4', name: '§5✦ Монумент Акта IV: Проект Семя',           light: 0.85, rarity: 'epic' },
    { id: 'monument_act5', name: '§d✦ Монумент Акта V: Раскол Архитекторов',    light: 0.90, rarity: 'epic' },
    { id: 'monument_act6', name: '§d✦ Монумент Акта VI: Завет Разлома',         light: 0.95, rarity: 'epic' },
    { id: 'monument_act7', name: '§c✦ Монумент Акта VII: Протокол Омега',       light: 1.00, rarity: 'epic' },
    { id: 'monument_act8', name: '§6★★★ Монумент Акта VIII: Вечные Архитекторы', light: 1.00, rarity: 'epic' }
  ]

  for (let i = 0; i < acts.length; i++) {
    let a = acts[i]
    event.create(a.id)
      .displayName(a.name)
      .stoneSoundType()
      .hardness(1.5)
      .resistance(1200.0)
      .requiresTool(false)
      .lightLevel(a.light)
      .notSolid()
      .fullBlock(false)
      .opaque(false)
      .defaultCutout()
      .box(1, 0, 1, 15, 16, 15)
      .tagBlock('minecraft:mineable/pickaxe')
      .item(itemBuilder => {
        itemBuilder.rarity(a.rarity)
        itemBuilder.glow(true)
      })
  }
})
