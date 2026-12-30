package com.aetherforge.checker.network;

import com.aetherforge.checker.client.ClientModBridge;
import net.minecraft.network.FriendlyByteBuf;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.fml.DistExecutor;
import net.minecraftforge.network.NetworkEvent;

import java.util.function.Supplier;

public class ServerVersionS2CPacket {
    private final String serverVersion;
    private final String serverCodename;
    private final int serverModCount;

    public ServerVersionS2CPacket(String serverVersion, String serverCodename, int serverModCount) {
        this.serverVersion = serverVersion == null ? "0.0.0" : serverVersion;
        this.serverCodename = serverCodename == null ? "" : serverCodename;
        this.serverModCount = serverModCount;
    }

    public static void encode(ServerVersionS2CPacket msg, FriendlyByteBuf buf) {
        buf.m_130070_(msg.serverVersion);
        buf.m_130070_(msg.serverCodename);
        buf.writeInt(msg.serverModCount);
    }

    public static ServerVersionS2CPacket decode(FriendlyByteBuf buf) {
        String ver = buf.m_130136_(64);
        String code = buf.m_130136_(128);
        int count = buf.readInt();
        return new ServerVersionS2CPacket(ver, code, count);
    }

    public static void handle(ServerVersionS2CPacket msg, Supplier<NetworkEvent.Context> ctxSupplier) {
        NetworkEvent.Context ctx = ctxSupplier.get();
        ctx.enqueueWork(() -> DistExecutor.unsafeRunWhenOn(Dist.CLIENT,
                () -> () -> ClientModBridge.onServerVersionReceived(msg.serverVersion, msg.serverCodename, msg.serverModCount)));
        ctx.setPacketHandled(true);
    }
}
