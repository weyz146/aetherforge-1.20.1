package com.aetherforge.checker.network;

import com.aetherforge.checker.client.ClientModBridge;
import net.minecraft.network.FriendlyByteBuf;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.fml.DistExecutor;
import net.minecraftforge.network.NetworkEvent;

import java.util.function.Supplier;

public final class CinematicEventS2CPacket {
    private final String title;
    private final String subtitle;
    private final String theme;
    private final int durationTicks;
    private final float shakeIntensity;
    private final boolean letterbox;

    public CinematicEventS2CPacket(String title, String subtitle, String theme, int durationTicks, float shakeIntensity, boolean letterbox) {
        this.title = title == null ? "" : title;
        this.subtitle = subtitle == null ? "" : subtitle;
        this.theme = theme == null ? "arcane" : theme;
        this.durationTicks = Math.max(0, Math.min(durationTicks, 400));
        this.shakeIntensity = Math.max(0.0f, Math.min(shakeIntensity, 5.0f));
        this.letterbox = letterbox;
    }

    public static void encode(CinematicEventS2CPacket msg, FriendlyByteBuf buf) {
        buf.m_130072_(msg.title, 160);
        buf.m_130072_(msg.subtitle, 220);
        buf.m_130072_(msg.theme, 32);
        buf.m_130130_(msg.durationTicks);
        buf.writeFloat(msg.shakeIntensity);
        buf.writeBoolean(msg.letterbox);
    }

    public static CinematicEventS2CPacket decode(FriendlyByteBuf buf) {
        String t = buf.m_130136_(160);
        String s = buf.m_130136_(220);
        String th = buf.m_130136_(32);
        int dur = buf.m_130242_();
        float sh = buf.readFloat();
        boolean lb = buf.readBoolean();
        return new CinematicEventS2CPacket(t, s, th, dur, sh, lb);
    }

    public static void handle(CinematicEventS2CPacket msg, Supplier<NetworkEvent.Context> ctxSupplier) {
        NetworkEvent.Context ctx = ctxSupplier.get();
        ctx.enqueueWork(() -> DistExecutor.unsafeRunWhenOn(Dist.CLIENT, () -> () ->
                ClientModBridge.onCinematicEvent(msg.title, msg.subtitle, msg.theme, msg.durationTicks, msg.shakeIntensity, msg.letterbox)
        ));
        ctx.setPacketHandled(true);
    }
}
