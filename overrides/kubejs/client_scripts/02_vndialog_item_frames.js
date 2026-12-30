// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - Custom Title Screen Overlay, Window Title &
//                                 VNDialog RPG Item Showcase Frames
// ============================================================================
// 1. Устанавливает фирменный заголовок окна «AETHERFORGE: RIFT LEGACY v2.0»
// 2. Рисует стильную техномагическую плашку сборки на главном меню (TitleScreen)
// 3. Рисует тёмную обсидианово-золотую витрину и RPG-слоты за всеми display_items в VNDialog!

let afDialogFieldsCache = null
let afDialogRenderErrLogged = false
let afTitleSetDone = false
let afTooltipMethodCache = null
let afTooltipMethodChecked = false

function invokeSafeItemTooltip(g, font, stack, mx, my) {
  if (!afTooltipMethodChecked) {
    afTooltipMethodChecked = true
    try {
      let cls = g.getClass()
      let fontCls = Java.loadClass('net.minecraft.client.gui.Font')
      let stackCls = Java.loadClass('net.minecraft.world.item.ItemStack')
      let intType = Java.type('java.lang.Integer').TYPE
      try {
        afTooltipMethodCache = cls.getMethod('m_280153_', fontCls, stackCls, intType, intType)
      } catch (e1) {
        afTooltipMethodCache = cls.getMethod('renderTooltip', fontCls, stackCls, intType, intType)
      }
    } catch (e2) {
      afTooltipMethodCache = null
    }
  }
  if (afTooltipMethodCache) {
    let IntCls = Java.type('java.lang.Integer')
    afTooltipMethodCache.invoke(g, [font, stack, IntCls.valueOf(mx | 0), IntCls.valueOf(my | 0)])
  }
}

function getDialogFields(screenClass) {
  if (afDialogFieldsCache) return afDialogFieldsCache
  let names = [
    'displayItemStacks',
    'dialogBoxX',
    'dialogBoxY',
    'dialogBoxWidth',
    'textFullyDisplayed',
    'showingHistory',
    'isClosing'
  ]
  let map = {}
  for (let i = 0; i < names.length; i++) {
    let f = screenClass.getDeclaredField(names[i])
    f.setAccessible(true)
    map[names[i]] = f
  }
  afDialogFieldsCache = map
  return map
}

function drawBorderRect(g, x1, y1, x2, y2, topColor, bottomColor, leftColor, rightColor) {
  g.fill(x1, y1, x2, y1 + 1, topColor | 0)
  g.fill(x1, y2 - 1, x2, y2, bottomColor | 0)
  g.fill(x1, y1 + 1, x1 + 1, y2 - 1, leftColor | 0)
  g.fill(x2 - 1, y1 + 1, x2, y2 - 1, rightColor | 0)
}

let afCachedTitleStr = null
let afTitleTickCounter = 0

function ensureWindowTitle() {
  if (afTitleTickCounter > 0) {
    afTitleTickCounter--
    return
  }
  afTitleTickCounter = 90
  try {
    let win = Client.getWindow()
    if (!win) return
    if (!afCachedTitleStr) {
      let ver = '3.1.0'
      let codename = 'Созвездие Архитекторов'
      try {
        let cfg = JsonIO.read('config/aetherforge_version.json')
        if (cfg) {
          if (cfg.version) ver = String(cfg.version)
          if (cfg.codename) codename = String(cfg.codename)
        }
      } catch (ignore) {}
      afCachedTitleStr = 'AETHERFORGE: RIFT LEGACY v' + ver + ' — ' + codename + ' (Forge 1.20.1)'
    }
    win.setTitle(afCachedTitleStr)
  } catch (e) {}
}

global.renderVNDialogItemFrames = function (event) {
  try {
    ensureWindowTitle()

    let screen = event.getScreen()
    if (!screen) return
    let cls = screen.getClass()
    let clsName = cls.getName()

    // ------------------------------------------------------------------------
    // А) RPG-витрина и золотые рамки предметов display_items в VNDialog
    // ------------------------------------------------------------------------
    if (clsName !== 'top.yourzi.dialog.ui.DialogScreen') return

    let fields = getDialogFields(cls)
    if (fields.showingHistory.getBoolean(screen)) return
    if (fields.isClosing.getBoolean(screen)) return
    if (!fields.textFullyDisplayed.getBoolean(screen)) return

    let stacks = fields.displayItemStacks.get(screen)
    if (!stacks || stacks.isEmpty()) return

    let count = stacks.size()
    let boxX = fields.dialogBoxX.getInt(screen)
    let boxY = fields.dialogBoxY.getInt(screen)
    let boxW = fields.dialogBoxWidth.getInt(screen)

    let itemSize = 16
    let spacing = 4
    let totalW = count * itemSize + Math.max(0, count - 1) * spacing
    let startX = boxX + Math.floor((boxW - totalW) / 2)
    let startY = boxY - itemSize - 5

    let g = event.getGuiGraphics()
    let mouseX = event.getMouseX()
    let mouseY = event.getMouseY()
    let font = Client.font

    // 1. Внешняя арканная витрина (Мистическая Аркана: дымчатый сланец + лунное серебро + аметист)
    let padX = 6
    let padTop = 5
    let padBot = 4
    let tx1 = startX - padX
    let ty1 = startY - padTop
    let tx2 = startX + totalW + padX
    let ty2 = startY + itemSize + padBot

    g.fill(tx1 + 1, ty2, tx2 + 1, ty2 + 2, 0x88000000 | 0)
    g.fill(tx2, ty1 + 1, tx2 + 2, ty2, 0x66000000 | 0)
    g.fill(tx1, ty1, tx2, ty2, 0xEA13111E | 0)
    g.fill(tx1 + 1, ty1 + 1, tx2 - 1, ty1 + 2, 0x44A78BFA | 0)
    drawBorderRect(g, tx1, ty1, tx2, ty2, 0xE8B8C2D6, 0xD8666E86, 0xCCA78BFA, 0xCCA78BFA)

    let rivet = 0xFFE2E8F4 | 0
    g.fill(tx1, ty1, tx1 + 2, ty1 + 2, rivet)
    g.fill(tx2 - 2, ty1, tx2, ty1 + 2, rivet)
    g.fill(tx1, ty2 - 2, tx1 + 2, ty2, rivet)
    g.fill(tx2 - 2, ty2 - 2, tx2, ty2, rivet)

    // 2. Индивидуальные RPG-слоты (18×18) + чёткая отрисовка 3D-предметов поверх
    let hoveredStack = null
    let curX = startX

    for (let i = 0; i < count; i++) {
      let stack = stacks.get(i)
      let sx1 = curX - 1
      let sy1 = startY - 1
      let sx2 = curX + itemSize + 1
      let sy2 = startY + itemSize + 1

      let isHover = mouseX >= sx1 && mouseX < sx2 && mouseY >= sy1 && mouseY < sy2

      g.fill(sx1, sy1, sx2, sy2, (isHover ? 0xF52A2242 : 0xF2181526) | 0)

      if (isHover) {
        drawBorderRect(g, sx1, sy1, sx2, sy2, 0xFFE0D8FF, 0xFFA78BFA, 0xFFC4B5FD, 0xFFA78BFA)
        hoveredStack = stack
      } else {
        drawBorderRect(g, sx1, sy1, sx2, sy2, 0xAA78809A, 0xCC242038, 0xAA645C84, 0xCC242038)
      }

      g.renderItem(stack, curX, startY)
      g.renderItemDecorations(font, stack, curX, startY)

      if (isHover) {
        g.fill(curX, startY, curX + itemSize, startY + itemSize, 0x33C4B5FD | 0)
      }

      curX += itemSize + spacing
    }

    // 3. Повторно рендерим тултип поверх всех рамок (без конфликта перегрузок Rhino!)
    if (hoveredStack) {
      invokeSafeItemTooltip(g, font, hoveredStack, mouseX, mouseY)
    }
  } catch (err) {
    if (!afDialogRenderErrLogged) {
      afDialogRenderErrLogged = true
      console.error('[Aetherforge] UI render error: ' + err)
    }
  }
}
