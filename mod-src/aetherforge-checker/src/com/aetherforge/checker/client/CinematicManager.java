package com.aetherforge.checker.client;

import com.mojang.blaze3d.systems.RenderSystem;
import com.mojang.blaze3d.vertex.PoseStack;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.Font;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.network.chat.Component;
import net.minecraftforge.client.event.ViewportEvent;

import java.util.Locale;

/**
 * AAA Cinematic Engine for AETHERFORGE: RIFT LEGACY v1.1.0:
 *  - Floating arcane stardust particles on TitleScreen
 *  - Dark Souls / Hollow Knight / Genshin-style animated Act, Dimension & Boss banners
 *  - Smooth letterbox bars, expanding golden-amethyst ornament lines & edge vignette pulses
 *  - Exponentially decaying smooth camera trauma shake
 */
public final class CinematicManager {
    private static final int PARTICLE_COUNT = 46;
    private static final float[] PX = new float[PARTICLE_COUNT];
    private static final float[] PY = new float[PARTICLE_COUNT];
    private static final float[] SPEED = new float[PARTICLE_COUNT];
    private static final float[] PHASE = new float[PARTICLE_COUNT];
    private static final int[] COLOR_IDX = new int[PARTICLE_COUNT];
    private static final int[] SIZE = new int[PARTICLE_COUNT];

    private static final int[] STARDUST_RGB = {
            0xA78BFA, // Soft Amethyst
            0xF2D28B, // Astral Gold
            0xE6E4FA, // Lunar Silver
            0x67E8F9  // Ethereal Cyan
    };

    static {
        long seed = 0xAE74EBF09EL;
        for (int i = 0; i < PARTICLE_COUNT; i++) {
            seed = seed * 6364136223846793005L + 1442695040888963407L;
            PX[i] = ((seed >>> 33) & 0x7FFFF) / (float) 0x80000;
            seed = seed * 6364136223846793005L + 1442695040888963407L;
            PY[i] = ((seed >>> 33) & 0x7FFFF) / (float) 0x80000;
            seed = seed * 6364136223846793005L + 1442695040888963407L;
            SPEED[i] = 0.014f + (((seed >>> 33) & 0xFFFF) / (float) 0x10000) * 0.028f;
            seed = seed * 6364136223846793005L + 1442695040888963407L;
            PHASE[i] = (((seed >>> 33) & 0xFFFF) / (float) 0x10000) * 6.283185f;
            COLOR_IDX[i] = (i % 7 == 0) ? 3 : (i % 3 == 0 ? 1 : (i % 2 == 0 ? 0 : 2));
            SIZE[i] = (i % 5 == 0) ? 2 : 1;
        }
    }

    // Active banner state
    private static String activeTitle = "";
    private static String activeSubtitle = "";
    private static String activeTheme = "arcane";
    private static boolean activeLetterbox = false;
    private static long bannerStartMs = 0L;
    private static long bannerDurationMs = 0L;

    // Active vignette pulse state
    private static long vignetteStartMs = 0L;
    private static long vignetteDurationMs = 0L;
    private static int vignetteRgb = 0xA78BFA;
    private static float vignettePeakAlpha = 0.0f;

    // Active camera shake state
    private static long shakeStartMs = 0L;
    private static long shakeDurationMs = 0L;
    private static float shakePeakIntensity = 0.0f;

    private CinematicManager() {}

    public static void trigger(String title, String subtitle, String theme, int durationTicks, float shakeIntensity, boolean letterbox) {
        long now = System.currentTimeMillis();
        String normTheme = (theme == null || theme.isBlank()) ? "arcane" : theme.toLowerCase(Locale.ROOT).trim();
        long durMs = Math.max(800L, durationTicks * 50L);

        int[] palette = getThemePalette(normTheme);

        if (title != null && !title.isBlank()) {
            activeTitle = title;
            activeSubtitle = subtitle == null ? "" : subtitle;
            activeTheme = normTheme;
            activeLetterbox = letterbox;
            bannerStartMs = now;
            bannerDurationMs = durMs;
        }

        // Vignette pulse always accompanies cinematics & shakes
        vignetteStartMs = now;
        vignetteDurationMs = (title != null && !title.isBlank()) ? Math.min(durMs, 2600L) : durMs;
        vignetteRgb = palette[2];
        vignettePeakAlpha = "crimson".equals(normTheme) ? 0.42f : (letterbox ? 0.24f : 0.30f);

        if (shakeIntensity > 0.01f) {
            shakeStartMs = now;
            shakeDurationMs = Math.min(Math.max(450L, (long) (shakeIntensity * 520L)), 2200L);
            shakePeakIntensity = Math.min(shakeIntensity, 4.0f);
        }
    }

    public static void clearAll() {
        bannerDurationMs = 0L;
        vignetteDurationMs = 0L;
        shakeDurationMs = 0L;
    }

    /**
     * Soft glowing amethyst & astral-gold stardust particles drifting upward over the TitleScreen castle.
     */
    public static void renderTitleParticles(GuiGraphics g, int width, int height) {
        double t = System.currentTimeMillis() / 1000.0;
        for (int i = 0; i < PARTICLE_COUNT; i++) {
            double yNorm = (PY[i] - t * SPEED[i]) % 1.0;
            if (yNorm < 0.0) yNorm += 1.0;

            double sway = Math.sin(t * (0.65 + (i % 5) * 0.14) + PHASE[i]) * (8.0 + (i % 4) * 3.5);
            int x = (int) (PX[i] * width + sway);
            int y = (int) (yNorm * height);

            if (x < -4 || x > width + 4 || y < -4 || y > height + 4) continue;

            // Fade smoothly near top and bottom screen edges + twinkle
            double edgeFade = Math.min(1.0, Math.min(yNorm * 6.0, (1.0 - yNorm) * 6.0));
            double twinkle = 0.45 + 0.55 * Math.sin(t * (1.8 + (i % 6) * 0.35) + PHASE[i] * 2.0);
            int coreAlpha = clampByte((int) (edgeFade * twinkle * 210.0));
            if (coreAlpha < 12) continue;

            int rgb = STARDUST_RGB[COLOR_IDX[i]];
            int haloAlpha = clampByte(coreAlpha / 4);
            int sz = SIZE[i];

            // Outer soft glow halo
            g.m_280509_(x - 1, y - 1, x + sz + 1, y + sz + 1, (haloAlpha << 24) | rgb);
            // Bright inner star mote
            g.m_280509_(x, y, x + sz, y + sz, (coreAlpha << 24) | rgb);
        }
    }

    /**
     * Smooth exponentially decaying camera shake (pitch, yaw, roll).
     */
    public static void applyCameraShake(ViewportEvent.ComputeCameraAngles event) {
        if (shakeDurationMs <= 0L) return;
        long elapsed = System.currentTimeMillis() - shakeStartMs;
        if (elapsed < 0L || elapsed >= shakeDurationMs) {
            shakeDurationMs = 0L;
            return;
        }
        float progress = (float) elapsed / (float) shakeDurationMs;
        float decay = (1.0f - progress) * (1.0f - progress);
        double t = elapsed / 1000.0;

        float amp = shakePeakIntensity * decay;
        float yawOff = (float) (Math.sin(t * 47.0) * 0.55 + Math.cos(t * 73.0) * 0.35) * amp;
        float pitchOff = (float) (Math.cos(t * 53.0) * 0.50 + Math.sin(t * 81.0) * 0.30) * amp;
        float rollOff = (float) (Math.sin(t * 39.0) * 0.45) * amp;

        yawOff = clampFloat(yawOff, -2.4f, 2.4f);
        pitchOff = clampFloat(pitchOff, -2.2f, 2.2f);
        rollOff = clampFloat(rollOff, -1.6f, 1.6f);

        event.setYaw(event.getYaw() + yawOff);
        event.setPitch(event.getPitch() + pitchOff);
        event.setRoll(event.getRoll() + rollOff);
    }

    /**
     * Renders HUD vignette pulse, smooth cinema letterbox bars, and ornate animated Title + Subtitle banner.
     */
    public static void renderHudCinematic(GuiGraphics g, int width, int height) {
        Minecraft mc = Minecraft.m_91087_();
        if (mc == null || mc.f_91080_ != null) return; // Don't draw over open menus/VNDialog

        long now = System.currentTimeMillis();
        boolean hasVignette = vignetteDurationMs > 0L && (now - vignetteStartMs) >= 0L && (now - vignetteStartMs) < vignetteDurationMs;
        boolean hasBanner = bannerDurationMs > 0L && (now - bannerStartMs) >= 0L && (now - bannerStartMs) < bannerDurationMs;
        if (!hasVignette && !hasBanner) {
            if (vignetteDurationMs > 0L && (now - vignetteStartMs) >= vignetteDurationMs) vignetteDurationMs = 0L;
            if (bannerDurationMs > 0L && (now - bannerStartMs) >= bannerDurationMs) bannerDurationMs = 0L;
            return;
        }

        // Flush previous HUD layers (including 3D hotbar items at Z=150..300) and render cleanly ON TOP of everything!
        g.m_280262_();
        RenderSystem.disableDepthTest();
        RenderSystem.depthMask(false);
        PoseStack rootPose = g.m_280168_();
        rootPose.m_85836_();
        rootPose.m_252880_(0.0f, 0.0f, 800.0f);
        try {
            renderHudCinematicInner(g, mc, width, height, now);
            g.m_280262_();
        } finally {
            rootPose.m_85849_();
            RenderSystem.depthMask(true);
            RenderSystem.enableDepthTest();
        }
    }

    private static void renderHudCinematicInner(GuiGraphics g, Minecraft mc, int width, int height, long now) {
        // 1. Edge Vignette Pulse
        if (vignetteDurationMs > 0L) {
            long ve = now - vignetteStartMs;
            if (ve >= 0L && ve < vignetteDurationMs) {
                float vp = (float) ve / (float) vignetteDurationMs;
                float env = (vp < 0.16f)
                        ? easeOutCubic(vp / 0.16f)
                        : (float) Math.pow(1.0f - (vp - 0.16f) / 0.84f, 1.7);
                float alpha = vignettePeakAlpha * env;
                if (alpha > 0.01f) {
                    renderEdgeVignette(g, width, height, vignetteRgb, alpha);
                }
            } else {
                vignetteDurationMs = 0L;
            }
        }

        // 2. Cinematic Letterbox + Ornate Title Banner
        if (bannerDurationMs <= 0L) return;
        long elapsed = now - bannerStartMs;
        if (elapsed < 0L || elapsed >= bannerDurationMs) {
            bannerDurationMs = 0L;
            return;
        }

        float totalSec = bannerDurationMs / 1000.0f;
        float tSec = elapsed / 1000.0f;
        float fadeInSec = Math.min(0.65f, totalSec * 0.22f);
        float fadeOutSec = Math.min(0.95f, totalSec * 0.28f);

        float alpha;
        float reveal;
        if (tSec < fadeInSec) {
            float u = tSec / fadeInSec;
            alpha = easeOutCubic(u);
            reveal = easeOutCubic(u);
        } else if (tSec > totalSec - fadeOutSec) {
            float u = (totalSec - tSec) / fadeOutSec;
            alpha = easeInOutQuad(Math.max(0.0f, u));
            reveal = 1.0f;
        } else {
            alpha = 1.0f;
            reveal = 1.0f;
        }

        int[] pal = getThemePalette(activeTheme);
        int titleRgb = pal[0];
        int accentRgb = pal[1];
        int glowRgb = pal[2];

        // 2A. Cinema Letterbox Bars (top & bottom — cleanly covers hotbar, hearts, XP & minimap!)
        if (activeLetterbox) {
            int maxBar = Math.max(38, Math.min(54, height / 6));
            int barH = Math.round(maxBar * alpha);
            if (barH > 0) {
                int barBg = (clampByte((int) (246 * alpha)) << 24) | 0x06050B;
                int trim = (clampByte((int) (195 * alpha)) << 24) | accentRgb;
                g.m_280509_(0, 0, width, barH, barBg);
                g.m_280509_(0, barH, width, barH + 1, trim);
                g.m_280509_(0, height - barH, width, height, barBg);
                g.m_280509_(0, height - barH - 1, width, height - barH, trim);
            }
        }

        // 2B. Centered Cosmic Ribbon + Ornate Expanding Lines + Scaled HD Title + Subtitle
        Font font = mc.f_91062_;
        int centerX = width / 2;
        int centerY = (int) (height * 0.27f);
        int slideY = (int) ((1.0f - reveal) * 7.0f);

        float titleScale = 1.55f;
        Component titleComp = Component.m_237113_(activeTitle);
        int titleW = (int) (font.m_92852_(titleComp) * titleScale);
        Component subComp = activeSubtitle.isBlank() ? null : Component.m_237113_(activeSubtitle);
        int subW = subComp == null ? 0 : font.m_92852_(subComp);

        int halfRibbonW = Math.max(Math.max(titleW, subW) / 2 + 44, 120);
        int ribbonTop = centerY - 18 + slideY;
        int ribbonBot = centerY + (subComp != null ? 24 : 14) + slideY;

        // Soft horizontal multi-band gradient scrim (darkest in center, fading cleanly to edges)
        int bands = 7;
        for (int b = 0; b < bands; b++) {
            float f0 = b / (float) bands;
            float f1 = (b + 1) / (float) bands;
            int w0 = (int) (halfRibbonW * f0);
            int w1 = (int) (halfRibbonW * f1);
            float bandOpacity = (1.0f - f0 * 0.85f) * 0.68f * alpha;
            int col = (clampByte((int) (255 * bandOpacity)) << 24) | 0x0D0A18;
            if (b == 0) {
                g.m_280509_(centerX - w1, ribbonTop, centerX + w1, ribbonBot, col);
            } else {
                g.m_280509_(centerX - w1, ribbonTop, centerX - w0, ribbonBot, col);
                g.m_280509_(centerX + w0, ribbonTop, centerX + w1, ribbonBot, col);
            }
        }

        // Expanding golden-amethyst ornament lines with center diamond star
        int lineHalf = (int) ((halfRibbonW - 14) * reveal);
        if (lineHalf > 6) {
            int lineMain = (clampByte((int) (225 * alpha)) << 24) | accentRgb;
            int lineSoft = (clampByte((int) (110 * alpha)) << 24) | glowRgb;
            int topLineY = ribbonTop + 2;
            int botLineY = ribbonBot - 3;

            // Core lines
            g.m_280509_(centerX - lineHalf, topLineY, centerX + lineHalf, topLineY + 1, lineMain);
            g.m_280509_(centerX - lineHalf, botLineY, centerX + lineHalf, botLineY + 1, lineMain);
            // Soft outer tips
            g.m_280509_(centerX - lineHalf - 10, topLineY, centerX - lineHalf, topLineY + 1, lineSoft);
            g.m_280509_(centerX + lineHalf, topLineY, centerX + lineHalf + 10, topLineY + 1, lineSoft);
            g.m_280509_(centerX - lineHalf - 10, botLineY, centerX - lineHalf, botLineY + 1, lineSoft);
            g.m_280509_(centerX + lineHalf, botLineY, centerX + lineHalf + 10, botLineY + 1, lineSoft);

            // Center 3x3 diamond jewel on top and bottom rule
            int gem = (clampByte((int) (255 * alpha)) << 24) | titleRgb;
            g.m_280509_(centerX - 1, topLineY - 1, centerX + 2, topLineY + 2, gem);
            g.m_280509_(centerX - 1, botLineY - 1, centerX + 2, botLineY + 2, gem);
        }

        // Draw crisp 1.55x scaled HD Title (Modern UI SDF renders this razor-sharp!)
        int titleAlpha = clampByte((int) (255 * alpha));
        if (titleAlpha >= 6) {
            PoseStack pose = g.m_280168_();
            pose.m_85836_();
            pose.m_252880_(centerX, centerY - 7 + slideY, 0.0f);
            pose.m_85841_(titleScale, titleScale, 1.0f);
            int rawW = font.m_92852_(titleComp);
            g.m_280614_(font, titleComp, -rawW / 2, 0, (titleAlpha << 24) | titleRgb, true);
            pose.m_85849_();
        }

        // Draw staggered Subtitle
        if (subComp != null) {
            float subU = clampFloat((tSec - 0.18f) / Math.max(0.25f, fadeInSec), 0.0f, 1.0f);
            float subFadeOut = (tSec > totalSec - fadeOutSec) ? alpha : 1.0f;
            int subAlpha = clampByte((int) (240 * easeOutCubic(subU) * subFadeOut));
            if (subAlpha >= 6) {
                g.m_280614_(font, subComp, centerX - subW / 2, centerY + 10 + slideY, (subAlpha << 24) | 0xE2DEFA, true);
            }
        }
    }

    private static void renderEdgeVignette(GuiGraphics g, int width, int height, int rgb, float peakAlpha) {
        int layers = 6;
        int maxThickY = Math.max(16, height / 6);
        int maxThickX = Math.max(16, width / 9);
        for (int i = 0; i < layers; i++) {
            float k = 1.0f - (i / (float) layers);
            int a = clampByte((int) (255.0f * peakAlpha * k * k * 0.42f));
            if (a < 2) continue;
            int col = (a << 24) | rgb;
            int ty0 = (i * maxThickY) / layers;
            int ty1 = ((i + 1) * maxThickY) / layers;
            int tx0 = (i * maxThickX) / layers;
            int tx1 = ((i + 1) * maxThickX) / layers;
            // Top & bottom strips
            g.m_280509_(0, ty0, width, ty1, col);
            g.m_280509_(0, height - ty1, width, height - ty0, col);
            // Left & right strips
            g.m_280509_(tx0, ty1, tx1, height - ty1, col);
            g.m_280509_(width - tx1, ty1, width - tx0, height - ty1, col);
        }
    }

    // Returns { titleRgb, accentLineRgb, vignetteGlowRgb }
    private static int[] getThemePalette(String theme) {
        return switch (theme) {
            case "gold" -> new int[]{0xFCE6A6, 0xE6C57F, 0xD9A74A};
            case "crimson" -> new int[]{0xFCA5A5, 0xEF4444, 0xB91C1C};
            case "twilight" -> new int[]{0xA7F3D0, 0x34D399, 0x10B981};
            case "aether" -> new int[]{0xE0F2FE, 0x7DD3FC, 0x38BDF8};
            case "nether" -> new int[]{0xFED7AA, 0xFB923C, 0xEA580C};
            case "abyss" -> new int[]{0x99F6E4, 0x2DD4BF, 0x0F766E};
            case "emerald" -> new int[]{0xBBF7D0, 0x4ADE80, 0x16A34A};
            default -> new int[]{0xF3E8FF, 0xC4B5FD, 0x8B5CF6}; // arcane
        };
    }

    private static float easeOutCubic(float t) {
        float u = 1.0f - clampFloat(t, 0.0f, 1.0f);
        return 1.0f - u * u * u;
    }

    private static float easeInOutQuad(float t) {
        float x = clampFloat(t, 0.0f, 1.0f);
        return x < 0.5f ? 2.0f * x * x : 1.0f - (float) Math.pow(-2.0f * x + 2.0f, 2.0) / 2.0f;
    }

    private static int clampByte(int v) {
        return Math.max(0, Math.min(255, v));
    }

    private static float clampFloat(float v, float lo, float hi) {
        return Math.max(lo, Math.min(hi, v));
    }
}
