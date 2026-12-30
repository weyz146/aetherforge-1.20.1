package com.aetherforge.checker;

import com.aetherforge.checker.client.ClientModBridge;
import com.aetherforge.checker.network.CheckerNetwork;
import com.aetherforge.checker.network.CinematicEventS2CPacket;
import com.aetherforge.checker.network.ServerVersionS2CPacket;
import com.mojang.brigadier.arguments.BoolArgumentType;
import com.mojang.brigadier.arguments.FloatArgumentType;
import com.mojang.brigadier.arguments.IntegerArgumentType;
import com.mojang.brigadier.arguments.StringArgumentType;
import net.minecraft.commands.Commands;
import net.minecraft.commands.arguments.EntityArgument;
import net.minecraft.server.level.ServerPlayer;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.common.MinecraftForge;
import net.minecraftforge.event.RegisterCommandsEvent;
import net.minecraftforge.event.entity.player.PlayerEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.DistExecutor;
import net.minecraftforge.fml.ModList;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.fml.event.lifecycle.FMLCommonSetupEvent;
import net.minecraftforge.fml.javafmlmod.FMLJavaModLoadingContext;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

import java.util.Collection;

@Mod(AetherforgeCheckerMod.MOD_ID)
public class AetherforgeCheckerMod {
    public static final String MOD_ID = "aetherforge_checker";
    public static final Logger LOGGER = LogManager.getLogger("AetherforgeChecker");

    public AetherforgeCheckerMod() {
        PackVersionConfig.load();
        LOGGER.info("[AetherforgeChecker] Loaded local pack version: v{} ({})",
                PackVersionConfig.getLocalVersion(), PackVersionConfig.getCodename());

        FMLJavaModLoadingContext.get().getModEventBus().addListener(this::onCommonSetup);
        MinecraftForge.EVENT_BUS.register(this);

        DistExecutor.unsafeRunWhenOn(Dist.CLIENT, () -> ClientModBridge::initClient);
    }

    private void onCommonSetup(final FMLCommonSetupEvent event) {
        event.enqueueWork(CheckerNetwork::register);
    }

    @SubscribeEvent
    public void onPlayerLoggedIn(PlayerEvent.PlayerLoggedInEvent event) {
        if (!(event.getEntity() instanceof ServerPlayer serverPlayer)) {
            return;
        }
        int modCount = ModList.get().size();
        CheckerNetwork.sendToPlayer(serverPlayer, new ServerVersionS2CPacket(
                PackVersionConfig.getLocalVersion(),
                PackVersionConfig.getCodename(),
                modCount
        ));
    }

    @SubscribeEvent
    public void onRegisterCommands(RegisterCommandsEvent event) {
        // /afcinematic banner <players> <theme> <durationTicks> <shake> <letterbox> <title|subtitle>
        // /afcinematic shake  <players> <theme> <durationTicks> <intensity>
        event.getDispatcher().register(
                Commands.m_82127_("afcinematic")
                        .requires(src -> src.m_6761_(2))
                        .then(Commands.m_82127_("banner")
                                .then(Commands.m_82129_("targets", EntityArgument.m_91470_())
                                        .then(Commands.m_82129_("theme", StringArgumentType.word())
                                                .then(Commands.m_82129_("duration", IntegerArgumentType.integer(20, 400))
                                                        .then(Commands.m_82129_("shake", FloatArgumentType.floatArg(0.0f, 4.0f))
                                                                .then(Commands.m_82129_("letterbox", BoolArgumentType.bool())
                                                                        .then(Commands.m_82129_("text", StringArgumentType.greedyString())
                                                                                .executes(ctx -> {
                                                                                    Collection<ServerPlayer> targets = EntityArgument.m_91477_(ctx, "targets");
                                                                                    String theme = StringArgumentType.getString(ctx, "theme");
                                                                                    int duration = IntegerArgumentType.getInteger(ctx, "duration");
                                                                                    float shake = FloatArgumentType.getFloat(ctx, "shake");
                                                                                    boolean letterbox = BoolArgumentType.getBool(ctx, "letterbox");
                                                                                    String raw = StringArgumentType.getString(ctx, "text");
                                                                                    String title = raw;
                                                                                    String subtitle = "";
                                                                                    int sep = raw.indexOf('|');
                                                                                    if (sep >= 0) {
                                                                                        title = raw.substring(0, sep).trim();
                                                                                        subtitle = raw.substring(sep + 1).trim();
                                                                                    }
                                                                                    CinematicEventS2CPacket pkt = new CinematicEventS2CPacket(
                                                                                            title, subtitle, theme, duration, shake, letterbox
                                                                                    );
                                                                                    for (ServerPlayer p : targets) {
                                                                                        CheckerNetwork.sendToPlayer(p, pkt);
                                                                                    }
                                                                                    return targets.size();
                                                                                })
                                                                        )
                                                                )
                                                        )
                                                )
                                        )
                                )
                        )
                        .then(Commands.m_82127_("shake")
                                .then(Commands.m_82129_("targets", EntityArgument.m_91470_())
                                        .then(Commands.m_82129_("theme", StringArgumentType.word())
                                                .then(Commands.m_82129_("duration", IntegerArgumentType.integer(10, 200))
                                                        .then(Commands.m_82129_("intensity", FloatArgumentType.floatArg(0.0f, 4.0f))
                                                                .executes(ctx -> {
                                                                    Collection<ServerPlayer> targets = EntityArgument.m_91477_(ctx, "targets");
                                                                    String theme = StringArgumentType.getString(ctx, "theme");
                                                                    int duration = IntegerArgumentType.getInteger(ctx, "duration");
                                                                    float intensity = FloatArgumentType.getFloat(ctx, "intensity");
                                                                    CinematicEventS2CPacket pkt = new CinematicEventS2CPacket(
                                                                            "", "", theme, duration, intensity, false
                                                                    );
                                                                    for (ServerPlayer p : targets) {
                                                                        CheckerNetwork.sendToPlayer(p, pkt);
                                                                    }
                                                                    return targets.size();
                                                                })
                                                        )
                                                )
                                        )
                                )
                        )
        );
    }
}
