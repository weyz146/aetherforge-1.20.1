package com.aetherforge.checker.client;

import com.aetherforge.checker.PackVersionConfig;
import net.minecraft.Util;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.components.Button;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.network.chat.Component;
import net.minecraft.util.FormattedCharSequence;

import java.util.ArrayList;
import java.util.List;

public class UpdateInfoScreen extends Screen {
    private final Screen parent;
    private int scrollOffset = 0;
    private int maxScroll = 0;
    private List<FormattedCharSequence> wrappedLines = new ArrayList<>();
    private String statusMessage = "";

    public UpdateInfoScreen(Screen parent) {
        super(Component.m_237113_("AETHERFORGE: RIFT LEGACY — Центр Версии"));
        this.parent = parent;
    }

    @Override
    protected void m_7856_() {
        int panelW = Math.min(430, this.f_96543_ - 28);
        int panelH = Math.min(256, this.f_96544_ - 28);
        int x1 = (this.f_96543_ - panelW) / 2;
        int y1 = (this.f_96544_ - panelH) / 2;
        int btnY = y1 + panelH - 28;

        boolean hasUpdate = UpdateCheckService.getState() == UpdateCheckService.State.UPDATE_AVAILABLE
                || isServerNewer();

        int gap = 6;
        int btnW = (panelW - 24 - gap * 2) / 3;

        if (hasUpdate) {
            this.m_142416_(Button.m_253074_(
                    Component.m_237113_("§a▲ Обновить и выйти"),
                    btn -> {
                        statusMessage = "§eЗапуск Aetherforge-Update.bat...";
                        String err = UpdateCheckService.launchExternalUpdaterAndStop(() -> {
                            Minecraft mc = Minecraft.m_91087_();
                            mc.execute(mc::m_91395_);
                        });
                        if (err != null) {
                            statusMessage = "§c" + err;
                        }
                    }
            ).m_252987_(x1 + 12, btnY, btnW, 20).m_253136_());
        } else {
            this.m_142416_(Button.m_253074_(
                    Component.m_237113_("§d↻ Проверить снова"),
                    btn -> {
                        statusMessage = "§7Проверяю GitHub Releases...";
                        UpdateCheckService.checkAsync();
                        rebuildWrappedLines(panelW - 34);
                    }
            ).m_252987_(x1 + 12, btnY, btnW, 20).m_253136_());
        }

        this.m_142416_(Button.m_253074_(
                Component.m_237113_("§bОткрыть GitHub"),
                btn -> Util.m_137581_().m_137646_(UpdateCheckService.getReleaseUrl())
        ).m_252987_(x1 + 12 + btnW + gap, btnY, btnW, 20).m_253136_());

        this.m_142416_(Button.m_253074_(
                Component.m_237113_("Закрыть"),
                btn -> this.m_7379_()
        ).m_252987_(x1 + 12 + (btnW + gap) * 2, btnY, btnW, 20).m_253136_());

        rebuildWrappedLines(panelW - 34);
    }

    private boolean isServerNewer() {
        String sv = UpdateCheckService.getConnectedServerVersion();
        return !sv.isBlank() && PackVersionConfig.compareSemVer(PackVersionConfig.getLocalVersion(), sv) < 0;
    }

    private void rebuildWrappedLines(int maxWidth) {
        List<FormattedCharSequence> out = new ArrayList<>();
        List<String> src = UpdateCheckService.getChangelogLines();
        if (src.isEmpty()) {
            if (UpdateCheckService.getState() == UpdateCheckService.State.CHECKING) {
                out.addAll(this.f_96547_.m_92923_(Component.m_237113_("§7Загрузка списка изменений с GitHub..."), maxWidth));
            } else {
                out.addAll(this.f_96547_.m_92923_(Component.m_237113_("§7Нет подключения к GitHub или список изменений пуст."), maxWidth));
            }
        } else {
            for (String line : src) {
                if (line.isEmpty()) {
                    out.add(sink -> true);
                } else {
                    out.addAll(this.f_96547_.m_92923_(Component.m_237113_(line), maxWidth));
                }
            }
        }
        this.wrappedLines = out;
    }

    @Override
    public boolean m_6050_(double mouseX, double mouseY, double delta) {
        scrollOffset -= (int) (delta * 16);
        if (scrollOffset < 0) scrollOffset = 0;
        if (scrollOffset > maxScroll) scrollOffset = maxScroll;
        return true;
    }

    @Override
    public void m_7379_() {
        Minecraft.m_91087_().m_91152_(this.parent);
    }

    @Override
    public void m_88315_(GuiGraphics g, int mouseX, int mouseY, float partialTick) {
        this.m_280273_(g);

        int panelW = Math.min(430, this.f_96543_ - 28);
        int panelH = Math.min(256, this.f_96544_ - 28);
        int x1 = (this.f_96543_ - panelW) / 2;
        int y1 = (this.f_96544_ - panelH) / 2;
        int x2 = x1 + panelW;
        int y2 = y1 + panelH;

        // Обсидиановый фон + тень «Мистическая Аркана»
        g.m_280509_(x1 + 3, y1 + 3, x2 + 3, y2 + 3, 0x88000000);
        g.m_280509_(x1, y1, x2, y2, 0xEE13111E);
        drawBorder(g, x1, y1, x2, y2, 0xE8B8C2D6, 0xD8666E86, 0xCCA78BFA, 0xCCA78BFA);

        // Угловые арканные заклёпки
        int rivet = 0xFFE2E8F4;
        g.m_280509_(x1, y1, x1 + 3, y1 + 3, rivet);
        g.m_280509_(x2 - 3, y1, x2, y1 + 3, rivet);
        g.m_280509_(x1, y2 - 3, x1 + 3, y2, rivet);
        g.m_280509_(x2 - 3, y2 - 3, x2, y2, rivet);

        // Заголовок
        g.m_280653_(this.f_96547_, Component.m_237113_("§d✦ §fAETHERFORGE: RIFT LEGACY §7— Центр Версии §d✦"), this.f_96543_ / 2, y1 + 10, 0xFFFFFF);
        g.m_280509_(x1 + 12, y1 + 23, x2 - 12, y1 + 24, 0x66A78BFA);

        // Строки статуса версий
        String localV = PackVersionConfig.getLocalVersion();
        String latestV = UpdateCheckService.getLatestVersion();
        String srvV = UpdateCheckService.getConnectedServerVersion();
        UpdateCheckService.State st = UpdateCheckService.getState();

        String statusBadge = switch (st) {
            case CHECKING -> "§7Проверка GitHub...";
            case UP_TO_DATE -> "§a✓ Установлена актуальная версия!";
            case UPDATE_AVAILABLE -> "§e▲ Доступно обновление: v" + latestV + "!";
            case OFFLINE -> "§8Нет связи с GitHub (офлайн)";
        };

        g.m_280614_(this.f_96547_, Component.m_237113_("§7У вас: §fv" + localV + "   §8|   §7Статус: " + statusBadge), x1 + 14, y1 + 30, 0xFFFFFF, true);
        if (!srvV.isBlank()) {
            int cmpSrv = PackVersionConfig.compareSemVer(localV, srvV);
            String srvStatus = (cmpSrv == 0) ? "§a(совпадает ✓)" : (cmpSrv < 0 ? "§c(устарела!)" : "§b(новее сервера)");
            g.m_280614_(this.f_96547_, Component.m_237113_("§7Сервер: §fv" + srvV + " " + srvStatus), x1 + 14, y1 + 42, 0xFFFFFF, true);
        } else {
            g.m_280614_(this.f_96547_, Component.m_237113_("§7Релиз: §d" + UpdateCheckService.getReleaseTitle()), x1 + 14, y1 + 42, 0xFFFFFF, true);
        }

        // Окно прокручиваемого списка изменений
        int boxX1 = x1 + 12;
        int boxY1 = y1 + 56;
        int boxX2 = x2 - 12;
        int boxY2 = y2 - 44;
        g.m_280509_(boxX1, boxY1, boxX2, boxY2, 0xD80B0914);
        drawBorder(g, boxX1, boxY1, boxX2, boxY2, 0x88645C84, 0x88242038, 0x88645C84, 0x88242038);

        if (wrappedLines.isEmpty() && st != UpdateCheckService.State.CHECKING) {
            rebuildWrappedLines(panelW - 34);
        } else if (st != UpdateCheckService.State.CHECKING && wrappedLines.size() <= 1 && !UpdateCheckService.getChangelogLines().isEmpty()) {
            rebuildWrappedLines(panelW - 34);
        }

        int lineH = 11;
        int viewH = (boxY2 - boxY1) - 10;
        int totalH = wrappedLines.size() * lineH;
        maxScroll = Math.max(0, totalH - viewH);
        if (scrollOffset > maxScroll) scrollOffset = maxScroll;

        g.m_280588_(boxX1 + 2, boxY1 + 2, boxX2 - 6, boxY2 - 2);
        int curY = boxY1 + 6 - scrollOffset;
        for (FormattedCharSequence seq : wrappedLines) {
            if (curY + lineH >= boxY1 && curY <= boxY2) {
                g.m_280649_(this.f_96547_, seq, boxX1 + 6, curY, 0xDCE3F5, false);
            }
            curY += lineH;
        }
        g.m_280618_();

        // Индикатор полосы прокрутки
        if (maxScroll > 0) {
            int trackH = boxY2 - boxY1 - 6;
            int thumbH = Math.max(16, (int) ((double) viewH / totalH * trackH));
            int thumbY = boxY1 + 3 + (int) ((double) scrollOffset / maxScroll * (trackH - thumbH));
            g.m_280509_(boxX2 - 5, boxY1 + 3, boxX2 - 2, boxY2 - 3, 0x55241E38);
            g.m_280509_(boxX2 - 5, thumbY, boxX2 - 2, thumbY + thumbH, 0xCCA78BFA);
        }

        if (!statusMessage.isBlank()) {
            g.m_280653_(this.f_96547_, Component.m_237113_(statusMessage), this.f_96543_ / 2, y2 - 39, 0xFFFFFF);
        } else {
            g.m_280653_(this.f_96547_, Component.m_237113_("§8Колесо мыши — прокрутка списка изменений · Автообновление закроет игру и запустит Aetherforge-Update.bat"), this.f_96543_ / 2, y2 - 39, 0x8C96B8);
        }

        super.m_88315_(g, mouseX, mouseY, partialTick);
    }

    private static void drawBorder(GuiGraphics g, int x1, int y1, int x2, int y2, int top, int bot, int left, int right) {
        g.m_280509_(x1, y1, x2, y1 + 1, top);
        g.m_280509_(x1, y2 - 1, x2, y2, bot);
        g.m_280509_(x1, y1 + 1, x1 + 1, y2 - 1, left);
        g.m_280509_(x2 - 1, y1 + 1, x2, y2 - 1, right);
    }
}
