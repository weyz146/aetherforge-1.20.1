package com.aetherforge.checker.client;

import com.aetherforge.checker.PackVersionConfig;
import com.aetherforge.checker.network.CheckerNetwork;
import com.aetherforge.checker.network.ClientVersionC2SPacket;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.components.toasts.SystemToast;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.network.chat.ClickEvent;
import net.minecraft.network.chat.Component;
import net.minecraft.network.chat.HoverEvent;
import net.minecraft.network.chat.MutableComponent;
import net.minecraft.network.chat.Style;

public final class ClientModBridge {
    private ClientModBridge() {}

    public static void initClient() {
        UpdateCheckService.checkAsync();
    }

    public static void onCinematicEvent(String title, String subtitle, String theme, int durationTicks, float shakeIntensity, boolean letterbox) {
        Minecraft mc = Minecraft.m_91087_();
        if (mc == null) return;
        mc.execute(() -> CinematicManager.trigger(title, subtitle, theme, durationTicks, shakeIntensity, letterbox));
    }

    public static void showToast(String title, String body) {
        Minecraft mc = Minecraft.m_91087_();
        if (mc == null) return;
        mc.execute(() -> SystemToast.m_94855_(
                mc.m_91300_(),
                SystemToast.SystemToastIds.PERIODIC_NOTIFICATION,
                Component.m_237113_(title),
                Component.m_237113_(body)
        ));
    }

    public static void onServerVersionReceived(String serverVersion, String serverCodename, int serverModCount) {
        UpdateCheckService.setConnectedServerInfo(serverVersion, serverCodename, serverModCount);
        String localVer = PackVersionConfig.getLocalVersion();
        CheckerNetwork.sendToServer(new ClientVersionC2SPacket(localVer));

        int cmp = PackVersionConfig.compareSemVer(localVer, serverVersion);
        if (cmp == 0) return;

        Minecraft mc = Minecraft.m_91087_();
        if (mc == null) return;
        mc.execute(() -> {
            LocalPlayer player = mc.f_91074_;
            if (player == null) return;

            if (cmp < 0) {
                showToast("§e▲ Обнови сборку!", "Сервер: v" + serverVersion + " · У вас: v" + localVer);

                player.m_213846_(Component.m_237113_("§8========================================================"));
                player.m_213846_(Component.m_237113_("§c⚠ [РАССИНХРОН ВЕРСИИ AETHERFORGE]"));
                player.m_213846_(Component.m_237113_("§7• На сервере установлена §av" + serverVersion + "§7, а у вас — §cv" + localVer + "§7!"));
                player.m_213846_(Component.m_237113_("§7• Закройте игру и запустите §eAetherforge-Update.bat §7(обновление за 15 сек)."));

                MutableComponent openUi = Component.m_237113_("§d[✦ Открыть Центр Обновления]")
                        .m_130948_(Style.f_131099_
                                .m_131142_(new ClickEvent(ClickEvent.Action.RUN_COMMAND, "/afversion"))
                                .m_131144_(new HoverEvent(HoverEvent.Action.f_130831_, Component.m_237113_("Показать изменения и кнопку автообновления"))));

                MutableComponent openGh = Component.m_237113_("§b[Открыть GitHub]")
                        .m_130948_(Style.f_131099_
                                .m_131142_(new ClickEvent(ClickEvent.Action.OPEN_URL, UpdateCheckService.getReleaseUrl()))
                                .m_131144_(new HoverEvent(HoverEvent.Action.f_130831_, Component.m_237113_("Открыть страницу релиза в браузере"))));

                player.m_213846_(Component.m_237113_("  ").m_7220_(openUi).m_7220_(Component.m_237113_("   ")).m_7220_(openGh));
                player.m_213846_(Component.m_237113_("§8========================================================"));
            } else {
                player.m_213846_(Component.m_237113_("§d✦ [Aetherforge] §7Сервер запущен на §ev" + serverVersion + "§7, а у вас более новая §bv" + localVer + "§7."));
            }
        });
    }
}
