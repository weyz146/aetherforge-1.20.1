package com.aetherforge.checker;

import com.aetherforge.checker.client.ClientModBridge;
import com.aetherforge.checker.network.CheckerNetwork;
import com.aetherforge.checker.network.ServerVersionS2CPacket;
import net.minecraft.server.level.ServerPlayer;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.common.MinecraftForge;
import net.minecraftforge.event.entity.player.PlayerEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.DistExecutor;
import net.minecraftforge.fml.ModList;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.fml.event.lifecycle.FMLCommonSetupEvent;
import net.minecraftforge.fml.javafmlmod.FMLJavaModLoadingContext;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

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
}
