import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import WebView, { WebViewNavigation } from "react-native-webview";

const PLAYVAULT_URL =
  "https://mohamadmehradmahmoudi-rgb.github.io/PlayVault-New/";
const PLAYVAULT_ORIGIN = "https://mohamadmehradmahmoudi-rgb.github.io";

function PlayVaultApp() {
  const webView = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [offline, setOffline] = useState(false);

  const reload = useCallback(() => {
    setFailed(false);
    setOffline(false);
    setLoading(true);
    webView.current?.reload();
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack) {
        webView.current?.goBack();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  const handleNavigation = useCallback((request: WebViewNavigation) => {
    const url = request.url;
    if (
      url.startsWith(PLAYVAULT_ORIGIN + "/") ||
      url === PLAYVAULT_ORIGIN ||
      url === "about:blank" ||
      url.startsWith("blob:") ||
      url.startsWith("data:")
    ) {
      return true;
    }

    if (url.startsWith("https://") || url.startsWith("mailto:") || url.startsWith("tel:")) {
      void Linking.openURL(url).catch(() => undefined);
    }
    return false;
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <StatusBar barStyle="light-content" backgroundColor="#050505" />
        <ExpoStatusBar style="light" backgroundColor="#050505" />
        <View style={styles.topLine}>
          <View style={styles.brandMark}>
            <Text style={styles.brandGlyph}>P</Text>
          </View>
          <View style={styles.brandTextWrap}>
            <Text style={styles.brand}>PLAYVAULT</Text>
            <Text style={styles.subtitle}>YOUR GAME UNIVERSE</Text>
          </View>
          <View style={styles.liveDot} />
        </View>

        {failed ? (
          <View style={styles.error}>
            <Text style={styles.errorTitle}>اتصال برقرار نشد</Text>
            <Text style={styles.errorText}>
              اتصال اینترنت را بررسی کن و دوباره تلاش کن. اطلاعات حساب و سایت تغییری نکرده‌اند.
            </Text>
            <Pressable accessibilityRole="button" onPress={reload} style={styles.retry}>
              <Text style={styles.retryText}>تلاش دوباره</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.webContainer}>
            {loading && (
              <View style={styles.loading}>
                <View style={styles.loadingMark}>
                  <Text style={styles.loadingGlyph}>P</Text>
                </View>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.loadingText}>در حال اتصال به PlayVault…</Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${Math.max(4, progress * 100)}%` }]} />
                </View>
              </View>
            )}
            <WebView
              ref={webView}
              source={{ uri: PLAYVAULT_URL }}
              style={styles.web}
              originWhitelist={["https://*", "about:*", "blob:*", "data:*"]}
              onShouldStartLoadWithRequest={handleNavigation}
              onLoadStart={() => {
                setLoading(true);
                setFailed(false);
                setOffline(false);
              }}
              onLoadProgress={({ nativeEvent }) => setProgress(nativeEvent.progress)}
              onLoadEnd={() => setLoading(false)}
              onNavigationStateChange={(nav) => setCanGoBack(nav.canGoBack)}
              onError={() => {
                setLoading(false);
                setFailed(true);
                setOffline(true);
              }}
              onHttpError={(event) => {
                if (event.nativeEvent.statusCode >= 500) {
                  setLoading(false);
                  setFailed(true);
                }
              }}
              javaScriptEnabled
              domStorageEnabled
              sharedCookiesEnabled
              thirdPartyCookiesEnabled
              allowsBackForwardNavigationGestures
              pullToRefreshEnabled
              setSupportMultipleWindows={false}
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction
              cacheEnabled
              cacheMode={Platform.OS === "android" ? "LOAD_DEFAULT" : undefined}
              applicationNameForUserAgent="PlayVaultMobile/1.0"
              onContentProcessDidTerminate={reload}
              onRenderProcessGone={reload}
              startInLoadingState={false}
              renderToHardwareTextureAndroid
              androidLayerType="hardware"
            />
          </View>
        )}

        <View style={styles.bottomBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="بازگشت"
            onPress={() => (canGoBack ? webView.current?.goBack() : undefined)}
            style={[styles.navButton, !canGoBack && styles.disabled]}
          >
            <Text style={styles.navIcon}>‹</Text>
            <Text style={styles.navLabel}>بازگشت</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={reload} style={styles.homeButton}>
            <Text style={styles.homeGlyph}>P</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="بارگذاری دوباره"
            onPress={reload}
            style={styles.navButton}
          >
            <Text style={styles.navIcon}>↻</Text>
            <Text style={styles.navLabel}>تازه‌سازی</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default function App() {
  return <PlayVaultApp />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#050505" },
  topLine: {
    height: 58,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#292929",
    backgroundColor: "#050505",
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#777",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#101010",
  },
  brandGlyph: { color: "#fff", fontSize: 20, fontWeight: "900" },
  brandTextWrap: { marginLeft: 10 },
  brand: { color: "#fff", fontSize: 13, fontWeight: "900", letterSpacing: 2.2 },
  subtitle: { color: "#777", fontSize: 8, letterSpacing: 1.8, marginTop: 2 },
  liveDot: {
    marginLeft: "auto",
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: "#d8d8d8",
  },
  webContainer: { flex: 1, backgroundColor: "#050505" },
  web: { flex: 1, backgroundColor: "#050505" },
  loading: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
    backgroundColor: "#050505",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  loadingMark: {
    width: 68,
    height: 68,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#777",
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  loadingGlyph: { color: "#fff", fontSize: 40, fontWeight: "900" },
  loadingText: { color: "#aaa", fontSize: 12 },
  progressTrack: { width: 150, height: 2, backgroundColor: "#252525", overflow: "hidden" },
  progressFill: { height: 2, backgroundColor: "#fff" },
  bottomBar: {
    height: 62,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#292929",
    backgroundColor: "#080808",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 18,
  },
  navButton: {
    minWidth: 76,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
  },
  disabled: { opacity: 0.35 },
  navIcon: { color: "#fff", fontSize: 23, lineHeight: 25 },
  navLabel: { color: "#999", fontSize: 9 },
  homeButton: {
    width: 42,
    height: 42,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#777",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#171717",
  },
  homeGlyph: { color: "#fff", fontSize: 25, fontWeight: "900" },
  error: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
    backgroundColor: "#050505",
  },
  errorTitle: { color: "#fff", fontSize: 21, fontWeight: "800", marginBottom: 10 },
  errorText: { color: "#aaa", fontSize: 13, lineHeight: 22, textAlign: "center" },
  retry: {
    marginTop: 22,
    minHeight: 48,
    minWidth: 150,
    borderRadius: 14,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  retryText: { color: "#050505", fontSize: 13, fontWeight: "800" },
});
