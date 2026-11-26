package com.mibox.customlauncher;

import android.app.Activity;
import android.app.ActivityManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * MX9 TV Launcher - Android 7.1 (API 25) ou superior.
 *
 * A interface (React/Vite) fica em assets/web e é servida por um "servidor" interno
 * em https://appassets.androidplatform.net (necessário porque scripts type="module"
 * não carregam via file://). Se o WebView do aparelho for antigo demais, abre a
 * interface simples assets/fallback.html, para o launcher nunca ficar com tela preta.
 */
public class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final String ORIGIN = "https://" + HOST;
    private static final int MIN_CHROME_FULL_UI = 111;   // exigido pelo Tailwind 4 / Vite 8
    private static final long HEALTH_CHECK_MS = 12000L;
    private static final String PREFS = "mx9_launcher";
    private static final String PREF_ASKED_WRITE = "asked_write_settings";

    private WebView webView;
    private PackageManager pm;
    private BroadcastReceiver packageReceiver;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean fallbackActive = false;
    private int chromeMajorCached = -1;

    /** Se a interface completa não renderizou nada, troca para a interface simples. */
    private final Runnable healthCheck = new Runnable() {
        @Override
        public void run() {
            if (fallbackActive || webView == null) return;
            webView.evaluateJavascript(
                    "(function(){var r=document.getElementById('root');return (r&&r.children.length>0)?'1':'0';})()",
                    new ValueCallback<String>() {
                        @Override
                        public void onReceiveValue(String value) {
                            if (!"\"1\"".equals(value)) {
                                loadFallback("A interface completa não carregou.");
                            }
                        }
                    });
        }
    };

    // ------------------------------------------------------------------ ciclo de vida

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        pm = getPackageManager();

        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true);
        }

        webView = new WebView(this);
        webView.setBackgroundColor(0xFF0E1014);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);

        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        webView.setWebViewClient(new LauncherClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage cm) {
                if (!fallbackActive && cm.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                    String msg = cm.message();
                    if (msg != null && (msg.contains("SyntaxError")
                            || msg.contains("Unexpected token")
                            || msg.contains("Unexpected identifier"))) {
                        loadFallback("Erro de compatibilidade no WebView.");
                    }
                }
                return super.onConsoleMessage(cm);
            }
        });
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
        setContentView(webView);

        registerPackageWatcher();

        int major = chromeMajor();
        chromeMajorCached = major;
        if (major > 0 && major < MIN_CHROME_FULL_UI) {
            loadFallback("WebView antigo (Chrome " + major + ").");
        } else {
            loadFullUi();
        }

        askWriteSettingsOnce();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        // Botão HOME do controle com o launcher já aberto: volta para o início.
        if (intent != null && intent.hasCategory(Intent.CATEGORY_HOME)) {
            runJs("if(window.handleBack){window.handleBack()}");
            notifyWebViewRefresh();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
        notifyWebViewRefresh();
    }

    @Override
    protected void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // Launcher nunca fecha com o Voltar.
        runJs("if(window.handleBack){window.handleBack()}else{document.activeElement.blur()}");
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        if (packageReceiver != null) {
            try {
                unregisterReceiver(packageReceiver);
            } catch (Exception ignored) {
            }
        }
        if (webView != null) {
            webView.removeJavascriptInterface("AndroidBridge");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    // ------------------------------------------------------------------ carregamento da interface

    private int chromeMajor() {
        try {
            String ua = webView.getSettings().getUserAgentString();
            Matcher m = Pattern.compile("Chrome/(\\d+)").matcher(ua == null ? "" : ua);
            if (m.find()) return Integer.parseInt(m.group(1));
        } catch (Exception ignored) {
        }
        return -1;
    }

    private void loadFullUi() {
        fallbackActive = false;
        webView.loadUrl(ORIGIN + "/index.html");
        handler.removeCallbacks(healthCheck);
        handler.postDelayed(healthCheck, HEALTH_CHECK_MS);
    }

    private void loadFallback(String reason) {
        if (fallbackActive || webView == null) return;
        fallbackActive = true;
        handler.removeCallbacks(healthCheck);
        toast(reason + " Abrindo interface simples.");
        webView.loadUrl(ORIGIN + "/fallback.html");
    }

    private class LauncherClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null || !HOST.equals(uri.getHost())) return null;
            return serveAsset(uri);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri != null && HOST.equals(uri.getHost())) return false;
            // Nunca navega para fora: o bridge só pode ser usado pela nossa própria interface.
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, uri);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (Exception ignored) {
            }
            return true;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            notifyWebViewRefresh();
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request != null && request.isForMainFrame()) {
                loadFallback("Falha ao abrir a interface.");
            }
        }
    }

    private WebResourceResponse serveAsset(Uri uri) {
        String path = uri.getPath();
        if (path == null || path.isEmpty() || "/".equals(path)) path = "/index.html";
        String assetPath = "/fallback.html".equals(path) ? "fallback.html" : "web" + path;
        if (assetPath.contains("..")) return notFound();
        try {
            InputStream in = getAssets().open(assetPath);
            String mime = mimeFor(assetPath);
            boolean text = mime.startsWith("text/")
                    || "application/json".equals(mime)
                    || "image/svg+xml".equals(mime);
            return new WebResourceResponse(mime, text ? "UTF-8" : null, in);
        } catch (IOException e) {
            return notFound();
        }
    }

    private WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
    }

    private static String mimeFor(String name) {
        String n = name.toLowerCase(Locale.US);
        if (n.endsWith(".html") || n.endsWith(".htm")) return "text/html";
        if (n.endsWith(".js") || n.endsWith(".mjs")) return "text/javascript";
        if (n.endsWith(".css")) return "text/css";
        if (n.endsWith(".json") || n.endsWith(".map")) return "application/json";
        if (n.endsWith(".svg")) return "image/svg+xml";
        if (n.endsWith(".png")) return "image/png";
        if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
        if (n.endsWith(".webp")) return "image/webp";
        if (n.endsWith(".gif")) return "image/gif";
        if (n.endsWith(".ico")) return "image/x-icon";
        if (n.endsWith(".woff2")) return "font/woff2";
        if (n.endsWith(".woff")) return "font/woff";
        if (n.endsWith(".ttf")) return "font/ttf";
        if (n.endsWith(".txt")) return "text/plain";
        if (n.endsWith(".wasm")) return "application/wasm";
        return "application/octet-stream";
    }

    // ------------------------------------------------------------------ utilidades

    private void runJs(final String js) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (webView != null) webView.evaluateJavascript(js, null);
            }
        });
    }

    private void notifyWebViewRefresh() {
        runJs("if(window.refreshDeviceApps){window.refreshDeviceApps()}");
    }

    private void toast(final String message) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(MainActivity.this, message, Toast.LENGTH_LONG).show();
            }
        });
    }

    /** Abre uma tela do sistema. Só retorna true se alguma Activity do aparelho atende o pedido. */
    private boolean openIntent(final Intent intent) {
        try {
            if (intent.resolveActivity(pm) == null) return false;
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        startActivity(intent);
                    } catch (Exception ignored) {
                    }
                }
            });
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean canWriteSettings() {
        return Build.VERSION.SDK_INT < 23 || Settings.System.canWrite(this);
    }

    private boolean openWriteSettingsScreen() {
        if (canWriteSettings()) return true;
        Intent i = new Intent(Settings.ACTION_MANAGE_WRITE_SETTINGS,
                Uri.parse("package:" + getPackageName()));
        if (openIntent(i)) return true;
        Intent d = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:" + getPackageName()));
        return openIntent(d);
    }

    /** Na primeira abertura, leva o usuário à tela do Android que libera "Modificar configurações do sistema". */
    private void askWriteSettingsOnce() {
        SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
        if (sp.getBoolean(PREF_ASKED_WRITE, false)) return;
        if (canWriteSettings()) return;
        sp.edit().putBoolean(PREF_ASKED_WRITE, true).apply();
        toast("Ative \"Permitir modificar configurações do sistema\" para o MX9 Launcher.");
        handler.postDelayed(new Runnable() {
            @Override
            public void run() {
                openWriteSettingsScreen();
            }
        }, 2500L);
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
            } catch (Exception ignored) {
            }
        }
    }

    // ------------------------------------------------------------------ ponte JS <-> Android

    private class AndroidBridge {

        @JavascriptInterface
        public String getInstalledApps() {
            JSONArray result = new JSONArray();
            Set<String> seen = new HashSet<String>();
            addActivities(result, seen, new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER));
            addActivities(result, seen, new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER));
            return result.toString();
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
                return openIntent(launch);
            } catch (Exception e) {
                return false;
            }
        }

        // ---- telas de configuração do sistema ----

        @JavascriptInterface
        public boolean openSystemSettings() {
            return openIntent(new Intent(Settings.ACTION_SETTINGS));
        }

        @JavascriptInterface
        public boolean openWifiSettings() {
            if (openIntent(new Intent(Settings.ACTION_WIFI_SETTINGS))) return true;
            if (openIntent(new Intent(Settings.ACTION_WIRELESS_SETTINGS))) return true;
            return openSystemSettings();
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
            if (openIntent(new Intent(Settings.ACTION_MANAGE_APPLICATIONS_SETTINGS))) return true;
            return openSystemSettings();
        }

        @JavascriptInterface
        public boolean openAppDetails(String packageName) {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            intent.setData(Uri.parse("package:" + packageName));
            return openIntent(intent);
        }

        /** Tela do Android para escolher o launcher padrão. */
        @JavascriptInterface
        public boolean openHomeSettings() {
            if (openIntent(new Intent(Settings.ACTION_HOME_SETTINGS))) return true;
            return openIntent(new Intent(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS));
        }

        // ---- instalar / desinstalar (sempre com confirmação do sistema) ----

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
            return openIntent(new Intent(Intent.ACTION_DELETE, Uri.parse("package:" + packageName)));
        }

        // ---- alterar configurações do sistema (WRITE_SETTINGS) ----

        @JavascriptInterface
        public boolean canWriteSettings() {
            return MainActivity.this.canWriteSettings();
        }

        @JavascriptInterface
        public boolean requestWriteSettings() {
            return openWriteSettingsScreen();
        }

        /** Só aceita chaves seguras: tempo de tela apagada e brilho. */
        @JavascriptInterface
        public boolean setSystemSettingInt(String key, int value) {
            if (!MainActivity.this.canWriteSettings()) return false;
            try {
                if (Settings.System.SCREEN_OFF_TIMEOUT.equals(key)) {
                    return Settings.System.putInt(getContentResolver(), key, Math.max(15000, value));
                }
                if (Settings.System.SCREEN_BRIGHTNESS.equals(key)) {
                    return Settings.System.putInt(getContentResolver(), key, Math.max(1, Math.min(255, value)));
                }
            } catch (Exception ignored) {
            }
            return false;
        }

        // ---- memória ----

        @JavascriptInterface
        public String clearBackgroundCache() {
            JSONObject res = new JSONObject();
            try {
                ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
                ActivityManager.MemoryInfo before = new ActivityManager.MemoryInfo();
                if (am != null) am.getMemoryInfo(before);

                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        if (webView != null) webView.clearCache(true);
                    }
                });

                String ime = Settings.Secure.getString(getContentResolver(), Settings.Secure.DEFAULT_INPUT_METHOD);
                String imePkg = (ime != null && ime.contains("/")) ? ime.substring(0, ime.indexOf('/')) : "";

                int killed = 0;
                if (am != null) {
                    for (ApplicationInfo app : pm.getInstalledApplications(0)) {
                        boolean system = (app.flags & ApplicationInfo.FLAG_SYSTEM) != 0
                                && (app.flags & ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) == 0;
                        if (system) continue;
                        if (app.packageName.equals(getPackageName())) continue;
                        if (app.packageName.equals(imePkg)) continue;
                        am.killBackgroundProcesses(app.packageName);
                        killed++;
                    }
                }

                // Dá tempo ao sistema de liberar a memória antes de medir.
                try {
                    Thread.sleep(700);
                } catch (InterruptedException ignored) {
                }

                ActivityManager.MemoryInfo after = new ActivityManager.MemoryInfo();
                if (am != null) am.getMemoryInfo(after);

                long freedMb = Math.max(0L, after.availMem - before.availMem) / (1024L * 1024L);
                res.put("ok", true);
                res.put("killedCount", killed);
                res.put("freedMb", freedMb);
                res.put("availMb", after.availMem / (1024L * 1024L));
                res.put("totalMb", after.totalMem / (1024L * 1024L));
            } catch (Exception e) {
                try {
                    res.put("ok", false);
                    res.put("error", String.valueOf(e.getMessage()));
                } catch (Exception ignored) {
                }
            }
            return res.toString();
        }

        // ---- utilidades da interface ----

        @JavascriptInterface
        public void showMessage(String message) {
            toast(message);
        }

        @JavascriptInterface
        public int getWebViewVersion() {
            return chromeMajorCached;
        }

        @JavascriptInterface
        public void reloadFullUi() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (webView != null) loadFullUi();
                }
            });
        }
    }
}
