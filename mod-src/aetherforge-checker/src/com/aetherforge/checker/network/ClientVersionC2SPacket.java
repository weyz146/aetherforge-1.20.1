package com.aetherforge.checker.network;

import com.aetherforge.checker.AetherforgeCheckerMod;
import com.aetherforge.checker.PackVersionConfig;
import net.minecraft.network.FriendlyByteBuf;
import net.minecraft.network.chat.Component;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.level.ServerPlayer;
import net.minecraftforge.network.NetworkEvent;

import java.util.function.Supplier;

public class ClientVersionC2SPacket {
    private final String clientVersion;

    public ClientVersionC2SPacket(String clientVersion) {
        this.clientVersion = clientVersion == null ? "0.0.0" : clientVersion;
    }

    public static void encode(ClientVersionC2SPacket msg, FriendlyByteBuf buf) {
        buf.m_130070_(msg.clientVersion);
    }

    public static ClientVersionC2SPacket decode(FriendlyByteBuf buf) {
        return new ClientVersionC2SPacket(buf.m_130136_(64));
    }

    public static void handle(ClientVersionC2SPacket msg, Supplier<NetworkEvent.Context> ctxSupplier) {
        NetworkEvent.Context ctx = ctxSupplier.get();
        ctx.enqueueWork(() -> {
            ServerPlayer sender = ctx.getSender();
            if (sender == null) return;
            String serverVer = PackVersionConfig.getLocalVersion();
            String clientVer = PackVersionConfig.cleanVer(msg.clientVersion);
            int cmp = PackVersionConfig.compareSemVer(clientVer, serverVer);
            if (cmp != 0) {
                String playerName = sender.m_36316_().getName();
                AetherforgeCheckerMod.LOGGER.warn("[AetherforgeChecker] Player {} joined with pack v{} (server is v{})",
                        playerName, clientVer, serverVer);
                MinecraftServer srv = sender.m_20194_();
                if (srv != null) {
                    String note = cmp < 0
                            ? "§d✦ [Aetherforge] §e" + playerName + " §7зашёл со старой версией §cv" + clientVer + " §7(сервер: §av" + serverVer + "§7) — посоветуйте запустить Aetherforge-Update.bat!"
                            : "§d✦ [Aetherforge] §e" + playerName + " §7зашёл с более новой версией §bv" + clientVer + " §7(сервер: §ev" + serverVer + "§7).";
                    Component comp = Component.m_237113_(note);
                    for (ServerPlayer p : srv.m_6846_().m_11314_()) {
                        if (p != sender) {
                            p.m_213846_(comp);
                        }
                    }
                }
            }
        });
        ctx.setPacketHandled(true);
    }
}
