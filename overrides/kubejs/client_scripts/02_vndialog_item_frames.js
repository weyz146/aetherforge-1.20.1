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

function ensureWindowTitle() {
  if (afTitleSetDone) return
  try {
    let win = Client.getWindow()
    if (win) {
      win.setTitle('AETHERFORGE: RIFT LEGACY v2.2 — Гармония Формы и Духа (Forge 1.20.1)')
      afTitleSetDone = true
    }
  } catch (e) {
    afTitleSetDone = true
  }
}

global.renderVNDialogItemFrames = function (event) {
  try {
    ensureWindowTitle()

    let screen = event.getScreen()
    if (!screen) return
    let cls = screen.getClass()
    let clsName = cls.getName()

    // ------------------------------------------------------------------------
    // А) Фирменная техномагическая плашка Aetherforge на главном меню
    // ------------------------------------------------------------------------
    if (clsName === 'net.minecraft.client.gui.screens.TitleScreen') {
      let g = event.getGuiGraphics()
      let font = Client.font
      let sw = screen.width
      let badgeStr = '§d✦ §fAETHERFORGE: RIFT LEGACY §7v2.2 §8| §d5 Сфер Развития · 336 квестов · Полная RU §d✦'
      let tw = font.width(badgeStr)
      let bx1 = Math.floor((sw - tw) / 2) - 10
      let bx2 = bx1 + tw + 20
      let by1 = 6
      let by2 = 22

      // Мистическая Аркана: дымчатый сланец + лунное серебро + мягкий аметист
      g.fill(bx1, by1, bx2, by2, 0xD413111E | 0)
      drawBorderRect(g, bx1, by1, bx2, by2, 0xE6B8C2D6, 0xD0666E86, 0xCCA78BFA, 0xCCA78BFA)
      g.fill(bx1, by1, bx1 + 2, by1 + 2, 0xFFE2E8F4 | 0)
      g.fill(bx2 - 2, by1, bx2, by1 + 2, 0xFFE2E8F4 | 0)
      g.fill(bx1, by2 - 2, bx1 + 2, by2, 0xFFE2E8F4 | 0)
      g.fill(bx2 - 2, by2 - 2, bx2, by2, 0xFFE2E8F4 | 0)
      g.drawString(font, Text.of(badgeStr), (bx1 + 10) | 0, (by1 + 4) | 0, 0xFFFFFF | 0)
      return
    }

    // ------------------------------------------------------------------------
    // Б) RPG-витрина и золотые рамки предметов display_items в VNDialog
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

    // 3. Повторно рендерим тултип поверх всех рамок
    if (hoveredStack) {
      if (typeof g.m_280153_ === 'function') {
        g.m_280153_(font, hoveredStack, mouseX | 0, mouseY | 0)
      } else {
        g.renderTooltip(font, hoveredStack, mouseX | 0, mouseY | 0)
      }
    }
  } catch (err) {
    if (!afDialogRenderErrLogged) {
      afDialogRenderErrLogged = true
      console.error('[Aetherforge] UI render error: ' + err)
    }
  }
}
