package com.aetherforge.checker.client;

import com.aetherforge.checker.AetherforgeCheckerMod;
import com.aetherforge.checker.PackVersionConfig;
import com.mojang.brigadier.arguments.StringArgumentType;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.components.Button;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.client.gui.screens.TitleScreen;
import net.minecraft.commands.Commands;
import net.minecraft.network.chat.Component;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.client.event.ClientPlayerNetworkEvent;
import net.minecraftforge.client.event.RegisterClientCommandsEvent;
import net.minecraftforge.client.event.RenderGuiEvent;
import net.minecraftforge.client.event.ScreenEvent;
import net.minecraftforge.client.event.ViewportEvent;
import net.minecraftforge.eventbus.api.EventPriority;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;

import java.util.Locale;

@Mod.EventBusSubscriber(modid = AetherforgeCheckerMod.MOD_ID, value = Dist.CLIENT, bus = Mod.EventBusSubscriber.Bus.FORGE)
public final class ClientEvents {
    private static Button versionButton = null;

    private ClientEvents() {}

    @SubscribeEvent
    public static void onScreenInitPost(ScreenEvent.Init.Post event) {
        Screen screen = event.getScreen();
        if (!(screen instanceof TitleScreen)) {
            versionButton = null;
            return;
        }

        int btnW = 114;
        int btnH = 18;
        int bx = screen.f_96543_ - btnW - 6;
        int by = 6;

        versionButton = Button.m_253074_(
                buildButtonLabel(),
                btn -> Minecraft.m_91087_().m_91152_(new UpdateInfoScreen(screen))
        ).m_252987_(bx, by, btnW, btnH).m_253136_();

        event.addListener(versionButton);
    }

    @SubscribeEvent
    public static void onScreenRenderPost(ScreenEvent.Render.Post event) {
        Screen screen = event.getScreen();
        if (!(screen instanceof TitleScreen)) return;

        GuiGraphics g = event.getGuiGraphics();

        // Плавная россыпь аметистовой и звёздно-золотой пыльцы над замком главного меню
        CinematicManager.renderTitleParticles(g, screen.f_96543_, screen.f_96544_);

        UpdateCheckService.State st = UpdateCheckService.getState();

        // Обновляем подпись кнопки, как только фоновый поток получит ответ от GitHub
        if (versionButton != null) {
            versionButton.m_93666_(buildButtonLabel());
        }

        if (st == UpdateCheckService.State.UPDATE_AVAILABLE) {
            if (!UpdateCheckService.isTitleToastShown()) {
                UpdateCheckService.markTitleToastShown();
                ClientModBridge.showToast(
                        "§e▲ Доступна Aetherforge v" + UpdateCheckService.getLatestVersion() + "!",
                        "Нажми кнопку обновления справа вверху"
                );
            }

            // Мягкая пульсирующая золотисто-аметистовая рамка вокруг кнопки обновления и аккуратная полоска-уведомление
            int btnW = 114;
            int bx = screen.f_96543_ - btnW - 6;
            int by = 6;
            double pulse = 0.5 + 0.5 * Math.sin(System.currentTimeMillis() / 320.0);
            int alpha = (int) (135 + pulse * 115);
            int glow = (alpha << 24) | 0xF5D08A;

            g.m_280509_(bx - 1, by - 1, bx + btnW + 1, by, glow);
            g.m_280509_(bx - 1, by + 18, bx + btnW + 1, by + 19, glow);
            g.m_280509_(bx - 1, by, bx, by + 18, glow);
            g.m_280509_(bx + btnW, by, bx + btnW + 1, by + 18, glow);

            String alert = "§e▲ Вышла Aetherforge v" + UpdateCheckService.getLatestVersion() + "! §7(у вас v" + PackVersionConfig.getLocalVersion() + ") — жмите кнопку справа вверху";
            int tw = Minecraft.m_91087_().f_91062_.m_92895_(alert);
            int ax1 = (screen.f_96543_ - tw) / 2 - 8;
            int ax2 = ax1 + tw + 16;
            int ay1 = 26;
            int ay2 = 40;
            g.m_280509_(ax1, ay1, ax2, ay2, 0xDF1B142B);
            g.m_280509_(ax1, ay1, ax2, ay1 + 1, glow);
            g.m_280509_(ax1, ay2 - 1, ax2, ay2, glow);
            g.m_280614_(Minecraft.m_91087_().f_91062_, Component.m_237113_(alert), ax1 + 8, ay1 + 3, 0xFFFFFF, true);
        }
    }

    @SubscribeEvent(priority = EventPriority.LOWEST)
    public static void onRenderGuiPost(RenderGuiEvent.Post event) {
        int sw = event.getWindow().m_85445_();
        int sh = event.getWindow().m_85446_();
        CinematicManager.renderHudCinematic(event.getGuiGraphics(), sw, sh);
    }

    @SubscribeEvent
    public static void onComputeCameraAngles(ViewportEvent.ComputeCameraAngles event) {
        CinematicManager.applyCameraShake(event);
    }

    @SubscribeEvent
    public static void onLoggingOut(ClientPlayerNetworkEvent.LoggingOut event) {
        CinematicManager.clearAll();
    }

    @SubscribeEvent
    public static void onRegisterClientCommands(RegisterClientCommandsEvent event) {
        event.getDispatcher().register(
                Commands.m_82127_("afversion").executes(ctx -> {
                    Minecraft mc = Minecraft.m_91087_();
                    mc.execute(() -> mc.m_91152_(new UpdateInfoScreen(null)));
                    return 1;
                })
        );

        // Предпросмотр кинематографических эффектов (act / boss / dim) прямо в игре!
        event.getDispatcher().register(
                Commands.m_82127_("afdemo")
                        .executes(ctx -> {
                            triggerDemo("act");
                            return 1;
                        })
                        .then(Commands.m_82129_("kind", StringArgumentType.word())
                                .executes(ctx -> {
                                    triggerDemo(StringArgumentType.getString(ctx, "kind"));
                                    return 1;
                                })
                        )
        );
    }

    private static void triggerDemo(String kind) {
        String k = kind == null ? "act" : kind.toLowerCase(Locale.ROOT);
        switch (k) {
            case "boss" -> CinematicManager.trigger(
                    "✦ ФАЗА ЯРОСТИ ✦",
                    "Предвестник-0 пробуждает протокол Омега!",
                    "crimson", 85, 2.5f, false
            );
            case "dim" -> CinematicManager.trigger(
                    "СУМЕРЕЧНЫЙ ЛЕС",
                    "Вечный полумрак · Обитель древних стражей",
                    "twilight", 95, 0.7f, true
            );
            case "aether" -> CinematicManager.trigger(
                    "НЕБЕСНЫЙ ЭФИР",
                    "Осколки древнего неба · Святилище Серафины",
                    "aether", 95, 0.8f, true
            );
            default -> CinematicManager.trigger(
                    "✦ АКТ II · СЛОМАННЫЕ КРЫЛЬЯ ✦",
                    "Печать I снята — Небесный барьер Разлома разрушен",
                    "gold", 110, 1.4f, true
            );
        }
    }

    private static Component buildButtonLabel() {
        String localV = PackVersionConfig.getLocalVersion();
        return switch (UpdateCheckService.getState()) {
            case CHECKING -> Component.m_237113_("§7v" + localV + " · ...");
            case UP_TO_DATE -> Component.m_237113_("§a✓ §fv" + localV);
            case UPDATE_AVAILABLE -> Component.m_237113_("§e▲ v" + UpdateCheckService.getLatestVersion() + "!");
            case OFFLINE -> Component.m_237113_("§7v" + localV + " (офлайн)");
        };
    }
}
