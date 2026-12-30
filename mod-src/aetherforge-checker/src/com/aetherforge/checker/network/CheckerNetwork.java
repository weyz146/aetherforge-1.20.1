package com.aetherforge.checker.network;

import com.aetherforge.checker.AetherforgeCheckerMod;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerPlayer;
import net.minecraftforge.network.NetworkDirection;
import net.minecraftforge.network.NetworkRegistry;
import net.minecraftforge.network.PacketDistributor;
import net.minecraftforge.network.simple.SimpleChannel;

import java.util.Optional;

public final class CheckerNetwork {
    private static final String PROTOCOL = "1";
    private static SimpleChannel channel;
    private static boolean registered = false;

    private CheckerNetwork() {}

    public static synchronized void register() {
        if (registered) return;
        registered = true;
        channel = NetworkRegistry.newSimpleChannel(
                new ResourceLocation(AetherforgeCheckerMod.MOD_ID, "version"),
                () -> PROTOCOL,
                s -> true,
                s -> true
        );
        channel.registerMessage(
                0,
                ServerVersionS2CPacket.class,
                ServerVersionS2CPacket::encode,
                ServerVersionS2CPacket::decode,
                ServerVersionS2CPacket::handle,
                Optional.of(NetworkDirection.PLAY_TO_CLIENT)
        );
        channel.registerMessage(
                1,
                ClientVersionC2SPacket.class,
                ClientVersionC2SPacket::encode,
                ClientVersionC2SPacket::decode,
                ClientVersionC2SPacket::handle,
                Optional.of(NetworkDirection.PLAY_TO_SERVER)
        );
        channel.registerMessage(
                2,
                CinematicEventS2CPacket.class,
                CinematicEventS2CPacket::encode,
                CinematicEventS2CPacket::decode,
                CinematicEventS2CPacket::handle,
                Optional.of(NetworkDirection.PLAY_TO_CLIENT)
        );
    }

    public static void sendToPlayer(ServerPlayer player, Object packet) {
        if (channel != null && player != null) {
            channel.send(PacketDistributor.PLAYER.with(() -> player), packet);
        }
    }

    public static void sendToServer(Object packet) {
        if (channel != null) {
            channel.sendToServer(packet);
        }
    }
}
