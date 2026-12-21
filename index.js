const sdk = window.vendetta || window.bunny;
const { commands, metro, ui, storage } = sdk;
const { findByName, findByProps, find } = metro;
const { React, ReactNative } = metro.common;
const {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Linking,
  Modal,
  SafeAreaView,
} = ReactNative;
const { showToast } = ui.toasts;

// Find WebView across all possible Discord 354 Metro shapes
const WebView =
  findByName("WebView") ||
  findByProps("WebView")?.WebView ||
  find((m) => m?.default?.displayName === "WebView")?.default ||
  find((m) => m?.displayName === "WebView");

// Find Discord's Navigation container / pushScreen as primary presenter
const Navigation =
  findByProps("push", "pop", "getRootState") ||
  findByProps("navigate", "goBack");

if (!storage.viewerBaseUrl) {
  storage.viewerBaseUrl = "https://svdex.moe";
}

let unregisterCommand = null;
let setGlobalVisible = null;

function L2DViewerScreen({ onClose }) {
  console.log("[BlueArchiveL2D] Rendering viewer. WebView found:", !!WebView);

  if (!WebView) {
    return React.createElement(
      SafeAreaView,
      { style: styles.fallbackContainer },
      React.createElement(
        Text,
        { style: styles.errorTitle },
        "iOS Discord WebView Not Found"
      ),
      React.createElement(
        Text,
        { style: styles.errorSub },
        "Discord 354 does not expose RNCWebView to Metro. Tap below to open the Live2D viewer in Safari:"
      ),
      React.createElement(
        TouchableOpacity,
        {
          style: styles.primaryBtn,
          onPress: () => Linking.openURL(storage.viewerBaseUrl),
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
    SafeAreaView,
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
        { style: { flexDirection: "row" } },
        React.createElement(
          TouchableOpacity,
          {
            style: styles.secondaryBtn,
            onPress: () => Linking.openURL(storage.viewerBaseUrl),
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
      source: { uri: storage.viewerBaseUrl },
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
  console.log("[BlueArchiveL2D] launchViewer triggered!");
  showToast("Opening Blue Archive L2D...");

  // 1. Try Distra's native alert/modal API if available
  if (ui?.alerts?.showAlert) {
    try {
      ui.alerts.showAlert({
        title: "Blue Archive L2D",
        content: WebView
          ? "WebView module is available!"
          : "WebView module is NOT in Discord 354. Open in Safari?",
        confirmText: "Open in Safari",
        cancelText: "Cancel",
        onConfirm: () => Linking.openURL(storage.viewerBaseUrl),
      });
    } catch (e) {
      console.log("[BlueArchiveL2D] showAlert error:", e);
    }
  }

  // 2. Try Discord Navigation push if available
  if (Navigation?.push) {
    try {
      Navigation.push("L2DViewer", {
        render: () =>
          React.createElement(L2DViewerScreen, {
            onClose: () => Navigation.pop(),
          }),
      });
      return;
    } catch (e) {
      console.log("[BlueArchiveL2D] Navigation.push error:", e);
    }
  }

  // 3. Fallback: Open directly via iOS Safari / In-App Browser
  console.log("[BlueArchiveL2D] Falling back to Linking.openURL");
  Linking.openURL(storage.viewerBaseUrl);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111214",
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
    paddingVertical: 10,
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

module.exports = {
  onLoad() {
    console.log(
      "[BlueArchiveL2D] onLoad running. WebView:",
      !!WebView,
      "Nav:",
      !!Navigation
    );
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
    const [showModal, setShowModal] = React.useState(false);

    return React.createElement(
      View,
      { style: { padding: 16 } },
      React.createElement(
        Text,
        { style: { color: "#ffffff", fontWeight: "bold", fontSize: 16 } },
        "Live2D Viewer URL"
      ),
      React.createElement(
        Text,
        { style: { color: "#b5bac1", fontSize: 12, marginTop: 4 } },
        `Status: WebView=${WebView ? "Found" : "Missing"} | Nav=${Navigation ? "Found" : "Missing"}`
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
        {
          style: styles.primaryBtn,
          onPress: () => setShowModal(true),
        },
        React.createElement(
          Text,
          { style: { color: "#fff", textAlign: "center", fontWeight: "bold" } },
          "Open Viewer Modal"
        )
      ),
      Modal
        ? React.createElement(
            Modal,
            {
              visible: showModal,
              animationType: "slide",
              onRequestClose: () => setShowModal(false),
            },
            React.createElement(L2DViewerScreen, {
              onClose: () => setShowModal(false),
            })
          )
        : null
    );
  },
};
