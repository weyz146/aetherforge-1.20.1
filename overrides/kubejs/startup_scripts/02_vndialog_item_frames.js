// ============================================================================
// AETHERFORGE: RIFT LEGACY v2.0 - VNDialog Item Showcase Frame Hook (Client)
// ============================================================================
// Регистрирует клиентский хук ScreenEvent.Render.Post, чтобы рисовать красивую
// техномагическую подложку и золотые RPG-рамки за 3D-предметами display_items
// в окне диалогов VNDialog (логика отрисовки лежит в client_scripts и
// перезагружается на лету через /kubejs reload client_scripts!).

if (Platform.isClientEnvironment()) {
  ForgeEvents.onEvent('net.minecraftforge.client.event.ScreenEvent$Render$Post', event => {
    if (global.renderVNDialogItemFrames) {
      global.renderVNDialogItemFrames(event)
    }
  })
}
