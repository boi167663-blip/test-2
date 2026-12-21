(function () {
  const { vendetta } = window;
  const { commands, metro, ui, storage } = vendetta;
  const { findByName, findByProps } = metro;
  const { React, ReactNative } = metro.common;
  const { View, Text, TouchableOpacity, StyleSheet } = ReactNative;

  // Locate Discord's internal WebView and Modal/Alert modules
  const WebView = findByName("WebView") || findByProps("WebView")?.WebView;
  const { openModal, closeModal } = findByProps("openModal", "closeModal") || {};
  const { showToast } = ui.toasts;

  // Default viewer URL (supports student ID/name query or direct viewer)
  if (!storage.viewerBaseUrl) {
    storage.viewerBaseUrl = "https://ba.svdex.moe/jp/live2d";
  }

  let unregisterCommand = null;

  function L2DModal({ studentQuery, modalKey }) {
    const targetUrl = studentQuery
      ? `${storage.viewerBaseUrl}?search=${encodeURIComponent(studentQuery)}`
      : storage.viewerBaseUrl;

    if (!WebView) {
      return React.createElement(
        View,
        { style: styles.fallbackContainer },
        React.createElement(
          Text,
          { style: styles.errorText },
          "WebView module not found in this Discord build."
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
          studentQuery ? `L2D: ${studentQuery}` : "Blue Archive Live2D"
        ),
        React.createElement(
          TouchableOpacity,
          {
            style: styles.closeBtn,
            onPress: () => closeModal && closeModal(modalKey),
          },
          React.createElement(Text, { style: styles.closeText }, "Close")
        )
      ),
      React.createElement(WebView, {
        source: { uri: targetUrl },
        style: styles.webview,
        javaScriptEnabled: true,
        domStorageEnabled: true,
        allowsInlineMediaPlayback: true,
        mediaPlaybackRequiresUserAction: false,
      })
    );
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
      height: 48,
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
    closeBtn: {
      backgroundColor: "#5865f2",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    closeText: {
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
    },
    errorText: {
      color: "#f23f43",
      fontSize: 15,
    },
  });

  return {
    onLoad() {
      unregisterCommand = commands.registerCommand({
        name: "l2d",
        displayName: "l2d",
        description: "Open the Blue Archive Live2D Memorial Lobby viewer",
        displayDescription: "Open the Blue Archive Live2D Memorial Lobby viewer",
        options: [
          {
            name: "student",
            displayName: "student",
            description: "Student name (optional)",
            displayDescription: "Student name (optional)",
            type: 3, // STRING
            required: false,
          },
        ],
        applicationId: "-1",
        inputType: 1,
        type: 1,
        execute(args) {
          const studentArg = args.find((a) => a.name === "student")?.value || "";
          if (!openModal) {
            showToast("Modal API unavailable on this Discord version.");
            return;
          }
          const key = "ba-l2d-modal-" + Date.now();
          openModal(key, () =>
            React.createElement(L2DModal, {
              studentQuery: studentArg,
              modalKey: key,
            })
          );
        },
      });
    },

    onUnload() {
      if (unregisterCommand) unregisterCommand();
    },

    settings() {
      return React.createElement(
        View,
        { style: { padding: 16 } },
        React.createElement(
          Text,
          { style: { color: "#ffffff", fontSize: 15, marginBottom: 8 } },
          "Type /l2d in any chat bar to launch the interactive Live2D viewer."
        ),
        React.createElement(
          TouchableOpacity,
          {
            style: styles.closeBtn,
            onPress: () => {
              const key = "ba-l2d-preview-" + Date.now();
              openModal?.(key, () =>
                React.createElement(L2DModal, { modalKey: key })
              );
            },
          },
          React.createElement(
            Text,
            { style: { color: "#fff", textAlign: "center", fontWeight: "bold" } },
            "Launch Viewer Now"
          )
        )
      );
    },
  };
})();
