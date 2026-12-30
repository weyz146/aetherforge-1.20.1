package com.aetherforge.checker;

import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import net.minecraftforge.fml.loading.FMLPaths;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

public final class PackVersionConfig {
    private static volatile String localVersion = "2.2.0";
    private static volatile String codename = "Гармония Формы и Духа";
    private static volatile String repo = "weyz146/aetherforge-1.20.1";
    private static volatile String serverAddress = "substrate-vegetarian.tun.ply.gg";

    private PackVersionConfig() {}

    public static void load() {
        Path gameDir = FMLPaths.GAMEDIR.get();
        Path configFile = gameDir.resolve("config").resolve("aetherforge_version.json");
        Path rootFile = gameDir.resolve("aetherforge_version.json");

        String bestVer = null;
        String foundCodename = null;
        String foundRepo = null;
        String foundServer = null;

        for (Path p : new Path[]{configFile, rootFile}) {
            if (!Files.isRegularFile(p)) continue;
            try {
                String raw = Files.readString(p, StandardCharsets.UTF_8);
                if (raw.startsWith("\uFEFF")) raw = raw.substring(1);
                JsonElement el = JsonParser.parseString(raw);
                if (el != null && el.isJsonObject()) {
                    JsonObject obj = el.getAsJsonObject();
                    String v = getStr(obj, "version");
                    if (v != null && !v.isBlank()) {
                        String clean = cleanVer(v);
                        if (bestVer == null || compareSemVer(clean, bestVer) > 0) {
                            bestVer = clean;
                        }
                    }
                    String cn = getStr(obj, "codename");
                    if (cn != null && !cn.isBlank()) foundCodename = cn;
                    String rp = getStr(obj, "repo");
                    if (rp != null && !rp.isBlank()) foundRepo = rp;
                    String sa = getStr(obj, "server_address");
                    if (sa != null && !sa.isBlank()) foundServer = sa;
                }
            } catch (Exception ex) {
                AetherforgeCheckerMod.LOGGER.warn("[AetherforgeChecker] Could not read {}: {}", p, ex.getMessage());
            }
        }

        if (bestVer != null) localVersion = bestVer;
        if (foundCodename != null) codename = foundCodename;
        if (foundRepo != null) repo = foundRepo;
        if (foundServer != null) serverAddress = foundServer;
    }

    private static String getStr(JsonObject obj, String key) {
        if (!obj.has(key) || obj.get(key).isJsonNull()) return null;
        try {
            return obj.get(key).getAsString();
        } catch (Exception e) {
            return null;
        }
    }

    public static String cleanVer(String raw) {
        if (raw == null) return "0.0.0";
        String s = raw.trim();
        if (s.startsWith("v") || s.startsWith("V")) s = s.substring(1);
        return s.trim();
    }

    public static int compareSemVer(String a, String b) {
        List<Integer> pa = parseNums(cleanVer(a));
        List<Integer> pb = parseNums(cleanVer(b));
        int max = Math.max(pa.size(), pb.size());
        for (int i = 0; i < max; i++) {
            int va = i < pa.size() ? pa.get(i) : 0;
            int vb = i < pb.size() ? pb.get(i) : 0;
            if (va != vb) return Integer.compare(va, vb);
        }
        return 0;
    }

    private static List<Integer> parseNums(String s) {
        List<Integer> out = new ArrayList<>();
        StringBuilder cur = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c >= '0' && c <= '9') {
                cur.append(c);
            } else if (cur.length() > 0) {
                try { out.add(Integer.parseInt(cur.toString())); } catch (NumberFormatException ignored) {}
                cur.setLength(0);
            }
        }
        if (cur.length() > 0) {
            try { out.add(Integer.parseInt(cur.toString())); } catch (NumberFormatException ignored) {}
        }
        return out;
    }

    public static String getLocalVersion() { return localVersion; }
    public static String getCodename() { return codename; }
    public static String getRepo() { return repo; }
    public static String getServerAddress() { return serverAddress; }
    public static Path getGameDir() { return FMLPaths.GAMEDIR.get(); }
}
