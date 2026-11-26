package com.mibox.customlauncher;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class MainActivity extends Activity {
    private WebView webView;
    private PackageManager pm;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        pm = getPackageManager();
        webView = new WebView(this);
        webView.setBackgroundColor(0xFF101114);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");
        setContentView(webView);
        webView.loadUrl("file:///android_asset/index.html");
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
                    item.put("isSystem", (info.activityInfo.applicationInfo.flags & android.content.pm.ApplicationInfo.FLAG_SYSTEM) != 0);
                    item.put("icon", "");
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
            } catch (Exception e) { return false; }
        }

        @JavascriptInterface
        public boolean openSystemSettings() {
            return openIntent(new Intent(android.provider.Settings.ACTION_SETTINGS));
        }

        @JavascriptInterface
        public boolean openMemorySettings() {
            if (openIntent(new Intent(android.provider.Settings.ACTION_APPLICATION_SETTINGS))) return true;
            return openIntent(new Intent(android.provider.Settings.ACTION_MANAGE_APPLICATIONS_SETTINGS));
        }

        private boolean openIntent(Intent intent) {
            try {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                return true;
            } catch (Exception e) { return false; }
        }

        @JavascriptInterface
        public void showMessage(String message) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, message, Toast.LENGTH_SHORT).show());
        }
    }

    @Override public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript("if(window.handleBack){window.handleBack()}else{document.activeElement.blur()}", null);
        } else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("AndroidBridge");
            webView.destroy();
        }
        super.onDestroy();
    }
}
