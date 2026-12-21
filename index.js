(function () {
  const sdk = window.vendetta || window.bunny;
  if (!sdk) return;

  const { commands, metro, ui, storage } = sdk;
  const { findByName, findByProps, find } = metro;
  const { React, ReactNative } = metro.common;
  const { View, Text, TouchableOpacity, TextInput, StyleSheet, Linking } = ReactNative;
  const { showToast } = ui.toasts;

  // Fallback-heavy module lookups for newer iOS Discord builds
  const WebView =
    findByName("WebView") ||
    findByProps("WebView")?.WebView ||
    find((m) => m?.default?.displayName === "WebView")?.default ||
    find((m) => m?.render?.toString?.().includes("RNCWebView"));

  const ModalModule =
    findByProps("openModal", "closeModal") ||
    findByProps("openModalLazy");

  const ActionSheetModule =
    findByProps("openLazy", "hideActionSheet") ||
    findByProps("showSimpleActionSheet");

  // Default & backup Live2D viewer URLs
  const PRESETS = [
    { name: "SVDex Viewer", url: "https://svdex.moe" },
    { name: "SchaleDB (Student L2D)", url: "https://schaledb.com" },
  ];

  if (!storage.viewerBaseUrl) {
    storage.viewerBaseUrl = PRESETS[0].url;
  }

  let unregisterCommand = null;

  function L2DViewerContent({ onClose }) {
    const [currentUrl, setCurrentUrl] = React.useState(storage.viewerBaseUrl);

    if (!WebView) {
      return React.createElement(
        View,
        { style: styles.fallbackContainer },
        React.createElement(
          Text,
          { style: styles.errorTitle },
          "iOS Discord WebView Not Found"
        ),
        React.createElement(
          Text,
          { style: styles.errorSub },
          "This Discord build stripped or renamed RNCWebView. Tap below to open in Safari instead:"
        ),
        React.createElement(
          TouchableOpacity,
          {
            style: styles.primaryBtn,
            onPress: () => Linking.openURL(currentUrl),
          },
          React.createElement(Text, { style: styles.btnText }, "Open in Safari")
        ),
        React.createElement(
          TouchableOpacity,
          { style: [styles.closeBtn, { marginTop: 12 }], onPress: onClose },
          React.createElement(Text, { style: styles.btnText }, "Close")
        )
      );
    }

    return React.createElement(
      View,
      { style: styles.container },
      React.createElement(
        View,
        { style: styles.header },
        React.createElement(
          Text,
          { style: styles.title },
          "Blue Archive Live2D"
        ),
        React.createElement(
          View,
          { style: { flexDirection: "row", gap: 8 } },
          React.createElement(
            TouchableOpacity,
            {
              style: styles.secondaryBtn,
              onPress: () => Linking.openURL(currentUrl),
            },
            React.createElement(Text, { style: styles.btnText }, "Safari")
          ),
          React.createElement(
            TouchableOpacity,
            { style: styles.closeBtn, onPress: onClose },
            React.createElement(Text, { style: styles.btnText }, "Close")
          )
        )
      ),
      React.createElement(WebView, {
        source: { uri: currentUrl },
        style: styles.webview,
        javaScriptEnabled: true,
        domStorageEnabled: true,
        allowsInlineMediaPlayback: true,
        mediaPlaybackRequiresUserAction: false,
        originWhitelist: ["*"],
      })
    );
  }

  function launchViewer() {
    try {
      if (ModalModule?.openModal) {
        const key = "ba-l2d-" + Date.now();
        ModalModule.openModal(key, () =>
          React.createElement(L2DViewerContent, {
            onClose: () => ModalModule.closeModal(key),
          })
        );
        return;
      }

      if (ActionSheetModule?.openLazy) {
        ActionSheetModule.openLazy(
          Promise.resolve({
            default: () =>
              React.createElement(
                View,
                { style: { height: 620 } },
                React.createElement(L2DViewerContent, {
                  onClose: () => ActionSheetModule.hideActionSheet?.(),
                })
              ),
          }),
          "BAL2DSheet"
        );
        return;
      }

      showToast("Error: Neither openModal nor openLazy found in this Discord build.");
    } catch (err) {
      showToast("L2D Crash: " + (err?.message || String(err)));
    }
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#111214",
      marginTop: 44,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      overflow: "hidden",
    },
    header: {
      height: 50,
      backgroundColor: "#1e1f22",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: "#2b2d31",
    },
    title: {
      color: "#ffffff",
      fontWeight: "bold",
      fontSize: 16,
    },
    primaryBtn: {
      backgroundColor: "#5865f2",
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
    },
    secondaryBtn: {
      backgroundColor: "#2b2d31",
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      marginRight: 8,
    },
    closeBtn: {
      backgroundColor: "#da373c",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    btnText: {
      color: "#ffffff",
      fontWeight: "600",
      fontSize: 13,
    },
    webview: {
      flex: 1,
      backgroundColor: "#000000",
    },
    fallbackContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#111214",
      padding: 24,
    },
    errorTitle: {
      color: "#f23f43",
      fontSize: 17,
      fontWeight: "bold",
      marginBottom: 8,
    },
    errorSub: {
      color: "#b5bac1",
      fontSize: 14,
      textAlign: "center",
      marginBottom: 16,
    },
    input: {
      backgroundColor: "#1e1f22",
      color: "#ffffff",
      borderRadius: 8,
      padding: 10,
      borderWidth: 1,
      borderColor: "#2b2d31",
      marginVertical: 10,
    },
  });

  return {
    onLoad() {
      unregisterCommand = commands.registerCommand({
        name: "l2d",
        displayName: "l2d",
        description: "Open the Blue Archive Live2D viewer",
        displayDescription: "Open the Blue Archive Live2D viewer",
        applicationId: "-1",
        inputType: 1,
        type: 1,
        execute() {
          launchViewer();
        },
      });
    },

    onUnload() {
      if (unregisterCommand) unregisterCommand();
    },

    settings() {
      const [url, setUrl] = React.useState(storage.viewerBaseUrl);

      return React.createElement(
        View,
        { style: { padding: 16 } },
        React.createElement(
          Text,
          { style: { color: "#ffffff", fontWeight: "bold", fontSize: 16 } },
          "Live2D Viewer URL"
        ),
        React.createElement(TextInput, {
          style: styles.input,
          value: url,
          onChangeText: (val) => {
            setUrl(val);
            storage.viewerBaseUrl = val;
          },
          placeholder: "https://...",
          placeholderTextColor: "#72767d",
          autoCapitalize: "none",
        }),
        React.createElement(
          TouchableOpacity,
          { style: styles.primaryBtn, onPress: launchViewer },
          React.createElement(
            Text,
            { style: { color: "#fff", textAlign: "center", fontWeight: "bold" } },
            "Test Launch Viewer"
          )
        )
      );
    },
  };
})();
