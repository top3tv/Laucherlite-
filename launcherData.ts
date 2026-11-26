import {
  AccentPreset,
  InstalledApp,
  LauncherSettings,
  NetworkConfig,
  StreamingCatalogItem,
  WallpaperPreset,
  WifiNetwork,
} from '../types/launcher';

export const WALLPAPER_THEMES: Record<
  WallpaperPreset,
  { label: string; desc: string; bgHex: string; surfaceHex: string; borderHex: string }
> = {
  'oled-black': {
    label: 'Preto OLED (Econômico)',
    desc: 'Consumo mínimo de memória para 4K',
    bgHex: '#08090C',
    surfaceHex: '#12141A',
    borderHex: '#232732',
  },
  'google-slate': {
    label: 'Google TV Padrão',
    desc: 'Cinza carvão equilibrado para salas escuras',
    bgHex: '#0E1014',
    surfaceHex: '#171A21',
    borderHex: '#2A2F3C',
  },
  'cinema-warm': {
    label: 'Cinema Noturno',
    desc: 'Tom escuro quente para conforto visual',
    bgHex: '#110F0E',
    surfaceHex: '#1B1816',
    borderHex: '#2E2926',
  },
  'midnight-indigo': {
    label: 'Índigo Profundo',
    desc: 'Base escura azulada estilo sala de cinema',
    bgHex: '#0B0E17',
    surfaceHex: '#141927',
    borderHex: '#273047',
  },
};

export const ACCENT_THEMES: Record<
  AccentPreset,
  { label: string; hex: string; softBg: string }
> = {
  'google-blue': {
    label: 'Azul TV',
    hex: '#78A9FF',
    softBg: 'rgba(120, 169, 255, 0.14)',
  },
  'pure-white': {
    label: 'Branco Puro',
    hex: '#F3F4F6',
    softBg: 'rgba(243, 244, 246, 0.12)',
  },
  emerald: {
    label: 'Esmeralda',
    hex: '#34D399',
    softBg: 'rgba(52, 211, 153, 0.14)',
  },
  amber: {
    label: 'Âmbar Cinema',
    hex: '#FBBF24',
    softBg: 'rgba(251, 191, 36, 0.14)',
  },
};

export const DEFAULT_SETTINGS: LauncherSettings = {
  performanceMode: 'ultra-light',
  wallpaper: 'google-slate',
  accent: 'google-blue',
  showHero: true,
  showSystemRow: true,
  showClock24h: true,
  hideSystemApps: false,
  gridDensity: '5',
  pinnedPackages: [
    'com.teamsmart.videomanager.tv',
    'com.netflix.ninja',
    'com.amazon.amazonvideo.livingroom',
    'org.videolan.vlc',
    'tv.pluto.android',
    'com.globo.globotv',
  ],
  boxLabel: 'MX9 Pro 4K',
};

export const STREAMING_CATALOG: StreamingCatalogItem[] = [
  {
    id: 'smarttube',
    name: 'SmartTube 4K',
    packageName: 'com.teamsmart.videomanager.tv',
    category: 'players',
    categoryLabel: 'Players 4K',
    sizeMb: '14 MB',
    videoSupport: '4K VP9 / 60fps',
    ramNote: 'Ideal 1GB RAM',
    description: 'Cliente YouTube leve para TV Box Android 7.1 com suporte a 4K HDR sem engasgos.',
    marketUrl: 'https://smarttubeapp.github.io/',
    accentHex: '#EF4444',
    shortCode: 'ST',
    recommendedFor1GB: true,
  },
  {
    id: 'youtube-tv',
    name: 'YouTube TV',
    packageName: 'com.google.android.youtube.tv',
    category: 'movies',
    categoryLabel: 'Filmes e Séries',
    sizeMb: '34 MB',
    videoSupport: '4K VP9',
    ramNote: 'Padrão TV',
    description: 'Aplicativo oficial do YouTube para Android TV com navegação por controle remoto.',
    marketUrl: 'market://details?id=com.google.android.youtube.tv',
    accentHex: '#DC2626',
    shortCode: 'YT',
    recommendedFor1GB: true,
  },
  {
    id: 'netflix',
    name: 'Netflix TV',
    packageName: 'com.netflix.ninja',
    category: 'movies',
    categoryLabel: 'Filmes e Séries',
    sizeMb: '28 MB',
    videoSupport: 'Full HD / 4K',
    ramNote: 'Versão TV Box',
    description: 'Interface otimizada para controle remoto com reprodução fluida em aparelhos de entrada.',
    marketUrl: 'market://details?id=com.netflix.ninja',
    accentHex: '#E50914',
    shortCode: 'NF',
    recommendedFor1GB: true,
  },
  {
    id: 'prime-video',
    name: 'Prime Video',
    packageName: 'com.amazon.amazonvideo.livingroom',
    category: 'movies',
    categoryLabel: 'Filmes e Séries',
    sizeMb: '31 MB',
    videoSupport: '4K HEVC',
    ramNote: 'Compatível 7.1',
    description: 'Catálogo Amazon Prime Video com decodificação por hardware H.265.',
    marketUrl: 'market://details?id=com.amazon.amazonvideo.livingroom',
    accentHex: '#00A8E1',
    shortCode: 'PV',
    recommendedFor1GB: true,
  },
  {
    id: 'disney-plus',
    name: 'Disney+',
    packageName: 'com.disney.disneyplus',
    category: 'movies',
    categoryLabel: 'Filmes e Séries',
    sizeMb: '42 MB',
    videoSupport: 'Full HD / 4K',
    ramNote: 'Requer 450MB livres',
    description: 'Filmes e séries da Disney, Pixar, Marvel e Star Wars em interface Android TV.',
    marketUrl: 'market://details?id=com.disney.disneyplus',
    accentHex: '#1D4ED8',
    shortCode: 'D+',
    recommendedFor1GB: false,
  },
  {
    id: 'max',
    name: 'Max',
    packageName: 'com.wbd.stream',
    category: 'movies',
    categoryLabel: 'Filmes e Séries',
    sizeMb: '39 MB',
    videoSupport: '4K HEVC',
    ramNote: 'Leve em modo 4K',
    description: 'Streaming HBO, Warner Bros e esportes ao vivo.',
    marketUrl: 'market://details?id=com.wbd.stream',
    accentHex: '#2563EB',
    shortCode: 'MX',
    recommendedFor1GB: false,
  },
  {
    id: 'globoplay',
    name: 'Globoplay',
    packageName: 'com.globo.globotv',
    category: 'live',
    categoryLabel: 'TV ao Vivo',
    sizeMb: '26 MB',
    videoSupport: 'Full HD / 4K',
    ramNote: 'Ideal 1GB RAM',
    description: 'Canais ao vivo, novelas, jornalismo e filmes nacionais para TV Box.',
    marketUrl: 'market://details?id=com.globo.globotv',
    accentHex: '#F97316',
    shortCode: 'GP',
    recommendedFor1GB: true,
  },
  {
    id: 'pluto-tv',
    name: 'Pluto TV',
    packageName: 'tv.pluto.android',
    category: 'live',
    categoryLabel: 'TV ao Vivo',
    sizeMb: '19 MB',
    videoSupport: 'HD / Full HD',
    ramNote: 'Muito leve',
    description: 'Canais gratuitos ao vivo de filmes, notícias, animes e esportes sem assinatura.',
    marketUrl: 'market://details?id=tv.pluto.android',
    accentHex: '#EAB308',
    shortCode: 'PL',
    recommendedFor1GB: true,
  },
  {
    id: 'vlc',
    name: 'VLC Media Player',
    packageName: 'org.videolan.vlc',
    category: 'players',
    categoryLabel: 'Players 4K',
    sizeMb: '22 MB',
    videoSupport: '4K HEVC Hardware',
    ramNote: 'Mínimo consumo RAM',
    description: 'Player universal leve com aceleração MediaCodec para vídeos 4K via USB ou rede SMB.',
    marketUrl: 'market://details?id=org.videolan.vlc',
    accentHex: '#EA580C',
    shortCode: 'VL',
    recommendedFor1GB: true,
  },
  {
    id: 'kodi',
    name: 'Kodi Leia (18.9)',
    packageName: 'org.xbmc.kodi',
    category: 'players',
    categoryLabel: 'Players 4K',
    sizeMb: '58 MB',
    videoSupport: '4K 60Hz Passthrough',
    ramNote: 'Versão Android 7.1',
    description: 'Central de mídia completa para bibliotecas locais, DLNA e add-ons em TV Box.',
    marketUrl: 'market://details?id=org.xbmc.kodi',
    accentHex: '#0284C7',
    shortCode: 'KD',
    recommendedFor1GB: true,
  },
  {
    id: 'stremio',
    name: 'Stremio TV',
    packageName: 'com.stremio.one',
    category: 'players',
    categoryLabel: 'Players 4K',
    sizeMb: '29 MB',
    videoSupport: '4K ExoPlayer',
    ramNote: 'Usar player externo VLC',
    description: 'Organizador de catálogos com suporte a reprodução por player externo 4K.',
    marketUrl: 'market://details?id=com.stremio.one',
    accentHex: '#7C3AED',
    shortCode: 'SR',
    recommendedFor1GB: true,
  },
  {
    id: 'plex',
    name: 'Plex TV',
    packageName: 'com.plexapp.android',
    category: 'players',
    categoryLabel: 'Players 4K',
    sizeMb: '33 MB',
    videoSupport: '4K Direct Play',
    ramNote: 'Ideal para LAN',
    description: 'Acesse filmes do seu servidor local sem transcodificação para máxima fluidez.',
    marketUrl: 'market://details?id=com.plexapp.android',
    accentHex: '#D97706',
    shortCode: 'PX',
    recommendedFor1GB: true,
  },
];

export const DEFAULT_PREVIEW_APPS: InstalledApp[] = [
  {
    name: 'SmartTube 4K',
    packageName: 'com.teamsmart.videomanager.tv',
    isSystem: false,
    category: 'player',
    colorHex: '#EF4444',
    shortTag: 'ST',
  },
  {
    name: 'Netflix TV',
    packageName: 'com.netflix.ninja',
    isSystem: false,
    category: 'streaming',
    colorHex: '#E50914',
    shortTag: 'NF',
  },
  {
    name: 'Prime Video',
    packageName: 'com.amazon.amazonvideo.livingroom',
    isSystem: false,
    category: 'streaming',
    colorHex: '#00A8E1',
    shortTag: 'PV',
  },
  {
    name: 'VLC Media Player',
    packageName: 'org.videolan.vlc',
    isSystem: false,
    category: 'player',
    colorHex: '#EA580C',
    shortTag: 'VL',
  },
  {
    name: 'Pluto TV',
    packageName: 'tv.pluto.android',
    isSystem: false,
    category: 'streaming',
    colorHex: '#EAB308',
    shortTag: 'PL',
  },
  {
    name: 'Globoplay',
    packageName: 'com.globo.globotv',
    isSystem: false,
    category: 'streaming',
    colorHex: '#F97316',
    shortTag: 'GP',
  },
  {
    name: 'Kodi 4K',
    packageName: 'org.xbmc.kodi',
    isSystem: false,
    category: 'player',
    colorHex: '#0284C7',
    shortTag: 'KD',
  },
  {
    name: 'Arquivos USB',
    packageName: 'com.android.documentsui',
    isSystem: true,
    category: 'system',
    colorHex: '#4B5563',
    shortTag: 'AR',
  },
  {
    name: 'Google Play Store',
    packageName: 'com.android.vending',
    isSystem: true,
    category: 'system',
    colorHex: '#0D9488',
    shortTag: 'PS',
  },
  {
    name: 'Configurações Android',
    packageName: 'com.android.settings',
    isSystem: true,
    category: 'system',
    colorHex: '#64748B',
    shortTag: 'CF',
  },
];

export const DEFAULT_WIFI_LIST: WifiNetwork[] = [
  { ssid: 'Casa_5GHz_Fibra', signal: 4, secured: true, band: '5 GHz', connected: true },
  { ssid: 'Casa_2.4GHz', signal: 4, secured: true, band: '2.4 GHz', connected: false },
  { ssid: 'Sala_Streaming', signal: 3, secured: true, band: '5 GHz', connected: false },
  { ssid: 'Visita_WiFi', signal: 2, secured: false, band: '2.4 GHz', connected: false },
];

export const DEFAULT_NETWORK_CONFIG: NetworkConfig = {
  mode: 'wifi',
  connectedSsid: 'Casa_5GHz_Fibra',
  ipMode: 'dhcp',
  ipAddress: '192.168.1.48',
  gateway: '192.168.1.1',
  dnsPreset: 'cloudflare',
  customDns: '1.1.1.1',
};

export const UPGRADED_MAIN_ACTIVITY_JAVA = `package com.mibox.customlauncher;

import android.app.Activity;
import android.app.ActivityManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class MainActivity extends Activity {
    private WebView webView;
    private PackageManager pm;
    private BroadcastReceiver packageReceiver;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        pm = getPackageManager();
        webView = new WebView(this);
        webView.setBackgroundColor(0xFF0E1014);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setRenderPriority(WebSettings.RenderPriority.HIGH);

        // Otimização de memória e aceleração 4K na MX9 Pro (1GB RAM)
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                notifyWebViewRefresh();
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
        setContentView(webView);
        webView.loadUrl("file:///android_asset/index.html");

        registerPackageWatcher();
    }

    private void registerPackageWatcher() {
        packageReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                notifyWebViewRefresh();
            }
        };
        IntentFilter filter = new IntentFilter();
        filter.addAction(Intent.ACTION_PACKAGE_ADDED);
        filter.addAction(Intent.ACTION_PACKAGE_REMOVED);
        filter.addAction(Intent.ACTION_PACKAGE_REPLACED);
        filter.addDataScheme("package");
        registerReceiver(packageReceiver, filter);
    }

    private void notifyWebViewRefresh() {
        if (webView != null) {
            runOnUiThread(() -> webView.evaluateJavascript(
                "if(window.refreshDeviceApps){window.refreshDeviceApps()}", null
            ));
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        notifyWebViewRefresh();
    }

    private String drawableToBase64(Drawable drawable) {
        if (drawable == null) return "";
        try {
            int size = 48;
            Bitmap bitmap;
            if (drawable instanceof BitmapDrawable && ((BitmapDrawable) drawable).getBitmap() != null) {
                bitmap = Bitmap.createScaledBitmap(((BitmapDrawable) drawable).getBitmap(), size, size, true);
            } else {
                bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
                Canvas canvas = new Canvas(bitmap);
                drawable.setBounds(0, 0, canvas.getWidth(), canvas.getHeight());
                drawable.draw(canvas);
            }
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.PNG, 85, out);
            return "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }

    private class AndroidBridge {
        @JavascriptInterface
        public String getInstalledApps() {
            JSONArray result = new JSONArray();
            Set<String> seen = new HashSet<String>();
            addActivities(result, seen, new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER));
            addActivities(result, seen, new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER));
            return result.toString();
        }

        private void addActivities(JSONArray out, Set<String> seen, Intent query) {
            List<ResolveInfo> apps = pm.queryIntentActivities(query, 0);
            for (ResolveInfo info : apps) {
                if (info.activityInfo == null) continue;
                String pkg = info.activityInfo.packageName;
                if (pkg.equals(getPackageName()) || !seen.add(pkg)) continue;
                try {
                    JSONObject item = new JSONObject();
                    item.put("name", info.loadLabel(pm).toString());
                    item.put("packageName", pkg);
                    item.put("isSystem", (info.activityInfo.applicationInfo.flags & ApplicationInfo.FLAG_SYSTEM) != 0);
                    item.put("icon", drawableToBase64(info.loadIcon(pm)));
                    out.put(item);
                } catch (Exception ignored) {}
            }
        }

        @JavascriptInterface
        public boolean launchApp(String packageName) {
            try {
                Intent launch = pm.getLaunchIntentForPackage(packageName);
                if (launch == null) {
                    Intent leanback = new Intent(Intent.ACTION_MAIN);
                    leanback.addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER);
                    leanback.setPackage(packageName);
                    List<ResolveInfo> matches = pm.queryIntentActivities(leanback, 0);
                    if (!matches.isEmpty()) {
                        ResolveInfo r = matches.get(0);
                        launch = new Intent(Intent.ACTION_MAIN);
                        launch.addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER);
                        launch.setClassName(packageName, r.activityInfo.name);
                    }
                }
                if (launch == null) return false;
                launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(launch);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean openSystemSettings() {
            return openIntent(new Intent(Settings.ACTION_SETTINGS));
        }

        @JavascriptInterface
        public boolean openWifiSettings() {
            if (openIntent(new Intent(Settings.ACTION_WIFI_SETTINGS))) return true;
            return openIntent(new Intent(Settings.ACTION_WIRELESS_SETTINGS));
        }

        @JavascriptInterface
        public boolean openNetworkSettings() {
            if (openIntent(new Intent(Settings.ACTION_WIRELESS_SETTINGS))) return true;
            return openSystemSettings();
        }

        @JavascriptInterface
        public boolean openDisplaySettings() {
            if (openIntent(new Intent(Settings.ACTION_DISPLAY_SETTINGS))) return true;
            return openSystemSettings();
        }

        @JavascriptInterface
        public boolean openMemorySettings() {
            if (openIntent(new Intent(Settings.ACTION_APPLICATION_SETTINGS))) return true;
            return openIntent(new Intent(Settings.ACTION_MANAGE_APPLICATIONS_SETTINGS));
        }

        @JavascriptInterface
        public boolean openAppDetails(String packageName) {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + packageName));
            return openIntent(intent);
        }

        @JavascriptInterface
        public boolean installApp(String packageName, String marketUrl) {
            Intent market = new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + packageName));
            if (openIntent(market)) return true;
            if (marketUrl != null && !marketUrl.isEmpty()) {
                return openIntent(new Intent(Intent.ACTION_VIEW, Uri.parse(marketUrl)));
            }
            return false;
        }

        @JavascriptInterface
        public boolean uninstallApp(String packageName) {
            Intent intent = new Intent(Intent.ACTION_DELETE, Uri.parse("package:" + packageName));
            return openIntent(intent);
        }

        @JavascriptInterface
        public String clearBackgroundCache() {
            JSONObject res = new JSONObject();
            try {
                ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
                ActivityManager.MemoryInfo beforeInfo = new ActivityManager.MemoryInfo();
                if (am != null) am.getMemoryInfo(beforeInfo);

                runOnUiThread(() -> {
                    if (webView != null) {
                        webView.clearCache(true);
                    }
                });

                int killed = 0;
                if (am != null) {
                    List<ApplicationInfo> packages = pm.getInstalledApplications(0);
                    String selfPkg = getPackageName();
                    for (ApplicationInfo app : packages) {
                        if ((app.flags & ApplicationInfo.FLAG_SYSTEM) != 0) continue;
                        if (app.packageName.equals(selfPkg)) continue;
                        am.killBackgroundProcesses(app.packageName);
                        killed++;
                    }
                }

                ActivityManager.MemoryInfo afterInfo = new ActivityManager.MemoryInfo();
                if (am != null) am.getMemoryInfo(afterInfo);

                long freedBytes = Math.max(0L, afterInfo.availMem - beforeInfo.availMem);
                long freedMb = freedBytes / (1024L * 1024L);
                long availMb = afterInfo.availMem / (1024L * 1024L);
                long totalMb = afterInfo.totalMem / (1024L * 1024L);

                res.put("ok", true);
                res.put("killedCount", killed);
                res.put("freedMb", freedMb);
                res.put("availMb", availMb);
                res.put("totalMb", totalMb);
            } catch (Exception e) {
                try {
                    res.put("ok", false);
                    res.put("error", e.getMessage());
                } catch (Exception ignored) {}
            }
            return res.toString();
        }

        private boolean openIntent(Intent intent) {
            try {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void showMessage(String message) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, message, Toast.LENGTH_SHORT).show());
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript("if(window.handleBack){window.handleBack()}else{document.activeElement.blur()}", null);
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (packageReceiver != null) {
            try {
                unregisterReceiver(packageReceiver);
            } catch (Exception ignored) {}
        }
        if (webView != null) {
            webView.removeJavascriptInterface("AndroidBridge");
            webView.destroy();
        }
        super.onDestroy();
    }
}`;

export const UPGRADED_ANDROID_MANIFEST_XML = `<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.mibox.customlauncher">

    <uses-sdk android:minSdkVersion="25" android:targetSdkVersion="28" />
    <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES" />
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
    <uses-permission android:name="android.permission.KILL_BACKGROUND_PROCESSES" />

    <application
        android:allowBackup="false"
        android:hardwareAccelerated="true"
        android:largeHeap="false"
        android:label="MX9 TV Launcher"
        android:theme="@android:style/Theme.Material.NoActionBar"
        android:usesCleartextTraffic="true">

        <activity
            android:name=".MainActivity"
            android:configChanges="keyboard|keyboardHidden|orientation|screenSize"
            android:exported="true"
            android:launchMode="singleTask"
            android:screenOrientation="landscape">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;
