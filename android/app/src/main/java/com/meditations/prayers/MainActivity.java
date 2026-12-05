package com.meditations.prayers;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final String PREFS_NAME = "MeditationsThemePrefs";
    private static final String KEY_PREFERENCE = "theme_preference";
    private static final String PREF_SYSTEM = "system";
    private static final String PREF_DARK = "dark";
    private static final String PREF_LIGHT = "light";

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        AppCompatDelegate.setDefaultNightMode(AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM);
        super.onCreate(savedInstanceState);

        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new ThemeBridge(), "AndroidThemeBridge");
        }

        boolean initialDark = resolveEffectiveDark(getApplicationContext().getResources().getConfiguration());
        applySystemBars(initialDark);

        if (getWindow() != null) {
            ViewCompat.requestApplyInsets(getWindow().getDecorView());
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        Configuration config = getApplicationContext().getResources().getConfiguration();
        boolean systemDark = isSystemDark(config);
        if (PREF_SYSTEM.equals(getSavedPreference())) {
            applySystemBars(systemDark);
        }
        notifyWebSystemTheme(systemDark);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        boolean systemDark = isSystemDark(newConfig);
        if (PREF_SYSTEM.equals(getSavedPreference())) {
            applySystemBars(systemDark);
        }
        notifyWebSystemTheme(systemDark);
    }

    private boolean isSystemDark(Configuration config) {
        if (config == null) {
            return false;
        }
        int nightMode = config.uiMode & Configuration.UI_MODE_NIGHT_MASK;
        if (nightMode == Configuration.UI_MODE_NIGHT_UNDEFINED) {
            Configuration appConfig = getApplicationContext().getResources().getConfiguration();
            nightMode = appConfig.uiMode & Configuration.UI_MODE_NIGHT_MASK;
        }
        return nightMode == Configuration.UI_MODE_NIGHT_YES;
    }

    private String getSavedPreference() {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        return prefs.getString(KEY_PREFERENCE, PREF_SYSTEM);
    }

    private boolean resolveEffectiveDark(Configuration config) {
        String pref = getSavedPreference();
        if (PREF_DARK.equals(pref)) {
            return true;
        }
        if (PREF_LIGHT.equals(pref)) {
            return false;
        }
        return isSystemDark(config);
    }

    @SuppressWarnings("deprecation")
    private void applySystemBars(boolean isDark) {
        int bgColor = Color.parseColor(isDark ? "#141210" : "#F5EDE0");

        Window window = getWindow();
        if (window != null) {
            window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
            window.getDecorView().setBackgroundColor(bgColor);
            window.setStatusBarColor(bgColor);
            window.setNavigationBarColor(bgColor);

            WindowInsetsControllerCompat insetsController =
                WindowCompat.getInsetsController(window, window.getDecorView());
            if (insetsController != null) {
                insetsController.setAppearanceLightStatusBars(!isDark);
                insetsController.setAppearanceLightNavigationBars(!isDark);
            }
        }

        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().setBackgroundColor(bgColor);
        }
    }

    private void notifyWebSystemTheme(boolean systemDark) {
        if (getBridge() == null || getBridge().getWebView() == null) {
            return;
        }
        final WebView webView = getBridge().getWebView();
        final String script =
            "window.dispatchEvent(new CustomEvent('androidSystemThemeChange', { detail: { isDark: "
                + systemDark
                + " } }));";
        webView.post(() -> webView.evaluateJavascript(script, null));
    }

    private class ThemeBridge {
        @JavascriptInterface
        public boolean isSystemDark() {
            return MainActivity.this.isSystemDark(getApplicationContext().getResources().getConfiguration());
        }

        @JavascriptInterface
        public void setThemeState(String preference, boolean isDark) {
            String normalized = PREF_SYSTEM;
            if (PREF_DARK.equals(preference)) {
                normalized = PREF_DARK;
            } else if (PREF_LIGHT.equals(preference)) {
                normalized = PREF_LIGHT;
            }
            getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putString(KEY_PREFERENCE, normalized)
                .apply();

            runOnUiThread(() -> applySystemBars(isDark));
        }
    }
}
