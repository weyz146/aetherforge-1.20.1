package com.aetherforge.checker.client;

import com.aetherforge.checker.AetherforgeCheckerMod;
import com.aetherforge.checker.PackVersionConfig;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CompletableFuture;

public final class UpdateCheckService {
    public enum State {
        CHECKING,
        UP_TO_DATE,
        UPDATE_AVAILABLE,
        OFFLINE
    }

    private static volatile State state = State.CHECKING;
    private static volatile String latestVersion = "";
    private static volatile String releaseTitle = "";
    private static volatile String releaseUrl = "https://github.com/weyz146/aetherforge-1.20.1/releases/latest";
    private static volatile List<String> changelogLines = Collections.emptyList();
    private static volatile String connectedServerVersion = "";
    private static volatile String connectedServerCodename = "";
    private static volatile int connectedServerModCount = 0;
    private static volatile boolean titleToastShown = false;

    private UpdateCheckService() {}

    public static void checkAsync() {
        state = State.CHECKING;
        PackVersionConfig.load();
        String repo = PackVersionConfig.getRepo();
        releaseUrl = "https://github.com/" + repo + "/releases/latest";

        CompletableFuture.runAsync(() -> {
            try {
                if (tryFetchGitHubRelease(repo)) return;
                if (tryFetchManifestFallback(repo)) return;
                state = State.OFFLINE;
            } catch (Exception ex) {
                AetherforgeCheckerMod.LOGGER.warn("[AetherforgeChecker] Update check failed: {}", ex.getMessage());
                state = State.OFFLINE;
            }
        });
    }

    private static boolean tryFetchGitHubRelease(String repo) {
        try {
            String jsonStr = httpGet("https://api.github.com/repos/" + repo + "/releases/latest", "application/vnd.github+json");
            if (jsonStr == null) return false;
            JsonObject obj = JsonParser.parseString(jsonStr).getAsJsonObject();
            String tag = obj.has("tag_name") && !obj.get("tag_name").isJsonNull() ? obj.get("tag_name").getAsString() : "";
            if (tag.isBlank()) return false;

            String cleanLatest = PackVersionConfig.cleanVer(tag);
            latestVersion = cleanLatest;
            releaseTitle = (obj.has("name") && !obj.get("name").isJsonNull()) ? obj.get("name").getAsString() : ("v" + cleanLatest);
            if (obj.has("html_url") && !obj.get("html_url").isJsonNull()) {
                releaseUrl = obj.get("html_url").getAsString();
            }
            String body = (obj.has("body") && !obj.get("body").isJsonNull()) ? obj.get("body").getAsString() : "";
            changelogLines = parseChangelog(body);

            int cmp = PackVersionConfig.compareSemVer(PackVersionConfig.getLocalVersion(), cleanLatest);
            state = (cmp < 0) ? State.UPDATE_AVAILABLE : State.UP_TO_DATE;
            AetherforgeCheckerMod.LOGGER.info("[AetherforgeChecker] GitHub latest=v{}, local=v{} -> {}",
                    cleanLatest, PackVersionConfig.getLocalVersion(), state);
            return true;
        } catch (Exception ex) {
            AetherforgeCheckerMod.LOGGER.debug("[AetherforgeChecker] GitHub API fallback: {}", ex.getMessage());
            return false;
        }
    }

    private static boolean tryFetchManifestFallback(String repo) {
        try {
            String jsonStr = httpGet("https://raw.githubusercontent.com/" + repo + "/refs/heads/main/relay/pack_manifest.json", "application/json");
            if (jsonStr == null) return false;
            JsonObject obj = JsonParser.parseString(jsonStr).getAsJsonObject();
            String ver = obj.has("version") && !obj.get("version").isJsonNull() ? obj.get("version").getAsString() : "";
            if (ver.isBlank()) return false;

            String cleanLatest = PackVersionConfig.cleanVer(ver);
            latestVersion = cleanLatest;
            releaseTitle = "AETHERFORGE: RIFT LEGACY v" + cleanLatest;
            releaseUrl = "https://github.com/" + repo + "/releases/tag/v" + cleanLatest;
            changelogLines = Collections.singletonList("Список изменений доступен на странице релиза GitHub.");

            int cmp = PackVersionConfig.compareSemVer(PackVersionConfig.getLocalVersion(), cleanLatest);
            state = (cmp < 0) ? State.UPDATE_AVAILABLE : State.UP_TO_DATE;
            return true;
        } catch (Exception ex) {
            return false;
        }
    }

    private static String httpGet(String urlStr, String accept) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
        conn.setRequestMethod("GET");
        conn.setConnectTimeout(3500);
        conn.setReadTimeout(3500);
        conn.setRequestProperty("User-Agent", "AetherforgeChecker/1.0");
        conn.setRequestProperty("Accept", accept);
        int code = conn.getResponseCode();
        if (code != 200) {
            conn.disconnect();
            return null;
        }
        try (InputStream is = conn.getInputStream(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[4096];
            int n;
            while ((n = is.read(buf)) != -1) {
                baos.write(buf, 0, n);
            }
            return baos.toString(StandardCharsets.UTF_8);
        } finally {
            conn.disconnect();
        }
    }

    private static List<String> parseChangelog(String markdown) {
        List<String> lines = new ArrayList<>();
        if (markdown == null || markdown.isBlank()) {
            lines.add("Свежая версия сборки AETHERFORGE: RIFT LEGACY!");
            return lines;
        }
        String[] rawLines = markdown.replace("\r\n", "\n").split("\n");
        for (String line : rawLines) {
            String t = line.trim();
            if (t.equals("---")) continue;
            if (t.isEmpty()) {
                if (!lines.isEmpty() && !lines.get(lines.size() - 1).isEmpty()) {
                    lines.add("");
                }
                continue;
            }
            if (t.startsWith("### ")) {
                lines.add("§d✦ " + stripMd(t.substring(4)));
            } else if (t.startsWith("## ")) {
                lines.add("§e★ " + stripMd(t.substring(3)));
            } else if (t.startsWith("# ")) {
                lines.add("§f" + stripMd(t.substring(2)));
            } else if (t.startsWith("> ")) {
                lines.add("§b" + stripMd(t.substring(2)));
            } else if (t.startsWith("- ") || t.startsWith("* ")) {
                lines.add("§7• §f" + stripMd(t.substring(2)));
            } else {
                lines.add("§7" + stripMd(t));
            }
        }
        return Collections.unmodifiableList(lines);
    }

    private static String stripMd(String s) {
        return s.replace("**", "").replace("`", "").replace("*", "");
    }

    public static String launchExternalUpdaterAndStop(Runnable stopMinecraftCallback) {
        try {
            Path gameDir = PackVersionConfig.getGameDir().toAbsolutePath().normalize();
            Path bat = findExistingUpdaterBat(gameDir);

            if (bat == null) {
                Path updDir = gameDir.resolve("aetherforge_updater");
                Files.createDirectories(updDir);
                bat = updDir.resolve("Aetherforge-Update.bat");
                String repo = PackVersionConfig.getRepo();
                String batContent = httpGet("https://raw.githubusercontent.com/" + repo + "/refs/heads/main/relay/Aetherforge-Update.bat", "text/plain");
                if (batContent == null || batContent.isBlank()) {
                    return "Не удалось скачать Aetherforge-Update.bat с GitHub.";
                }
                batContent = batContent.replace("\r\n", "\n").replace("\n", "\r\n");
                Files.writeString(bat, batContent, StandardCharsets.UTF_8);
            }

            String batAbs = bat.toAbsolutePath().toString();
            String gameAbs = gameDir.toAbsolutePath().toString();
            String cmdLine = "timeout /t 2 /nobreak >nul & call \"" + batAbs + "\" -TargetDir \"" + gameAbs + "\"";

            new ProcessBuilder("cmd.exe", "/c", "start", "\"Aetherforge Updater\"", "cmd.exe", "/c", cmdLine)
                    .directory(bat.getParent().toFile())
                    .start();

            if (stopMinecraftCallback != null) {
                stopMinecraftCallback.run();
            }
            return null;
        } catch (Exception ex) {
            AetherforgeCheckerMod.LOGGER.error("[AetherforgeChecker] Failed to launch updater: {}", ex.getMessage());
            return "Ошибка запуска апдейтера: " + ex.getMessage();
        }
    }

    private static Path findExistingUpdaterBat(Path gameDir) {
        String home = System.getProperty("user.home", "");
        List<Path> candidates = new ArrayList<>();
        candidates.add(gameDir.resolve("Aetherforge-Update.bat"));
        candidates.add(gameDir.resolve("aetherforge_updater").resolve("Aetherforge-Update.bat"));
        if (!home.isBlank()) {
            candidates.add(Paths.get(home, "Desktop", "Aetherforge-Relay", "Aetherforge-Update.bat"));
            candidates.add(Paths.get(home, "OneDrive", "Desktop", "Aetherforge-Relay", "Aetherforge-Update.bat"));
            candidates.add(Paths.get(home, "Desktop", "Aetherforge-Update.bat"));
            candidates.add(Paths.get(home, "OneDrive", "Desktop", "Aetherforge-Update.bat"));
        }
        for (Path p : candidates) {
            if (Files.isRegularFile(p)) return p;
        }
        return null;
    }

    public static State getState() { return state; }
    public static String getLatestVersion() { return latestVersion; }
    public static String getReleaseTitle() { return releaseTitle; }
    public static String getReleaseUrl() { return releaseUrl; }
    public static List<String> getChangelogLines() { return changelogLines; }
    public static String getConnectedServerVersion() { return connectedServerVersion; }
    public static String getConnectedServerCodename() { return connectedServerCodename; }
    public static int getConnectedServerModCount() { return connectedServerModCount; }
    public static void setConnectedServerInfo(String ver, String code, int modCount) {
        connectedServerVersion = ver == null ? "" : PackVersionConfig.cleanVer(ver);
        connectedServerCodename = code == null ? "" : code;
        connectedServerModCount = modCount;
    }
    public static boolean isTitleToastShown() { return titleToastShown; }
    public static void markTitleToastShown() { titleToastShown = true; }
}
