(function () {
  var sdk = window.vendetta || window.bunny;
  var commands = sdk.commands;
  var metro = sdk.metro;
  var ui = sdk.ui;
  var storage = sdk.storage;
  var findByName = metro.findByName;
  var findByProps = metro.findByProps;
  var find = metro.find;
  var React = metro.common.React;
  var ReactNative = metro.common.ReactNative;
  var View = ReactNative.View;
  var Text = ReactNative.Text;
  var TouchableOpacity = ReactNative.TouchableOpacity;
  var TextInput = ReactNative.TextInput;
  var StyleSheet = ReactNative.StyleSheet;
  var Linking = ReactNative.Linking;
  var Modal = ReactNative.Modal;
  var SafeAreaView = ReactNative.SafeAreaView;
  var showToast = ui.toasts.showToast;

  var WebView =
    findByName("WebView") ||
    (findByProps("WebView") && findByProps("WebView").WebView) ||
    (find(function (m) {
      return m && m.default && m.default.displayName === "WebView";
    }) &&
      find(function (m) {
        return m && m.default && m.default.displayName === "WebView";
      }).default) ||
    find(function (m) {
      return m && m.displayName === "WebView";
    });

  var Navigation =
    findByProps("push", "pop", "getRootState") ||
    findByProps("navigate", "goBack");

  if (!storage.viewerBaseUrl) {
    storage.viewerBaseUrl = "https://svdex.moe";
  }

  var unregisterCommand = null;

  function L2DViewerScreen(props) {
    var onClose = props.onClose;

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
            onPress: function () {
              Linking.openURL(storage.viewerBaseUrl);
            },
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
              onPress: function () {
                Linking.openURL(storage.viewerBaseUrl);
              },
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
    showToast("Opening Blue Archive L2D...");

    if (Navigation && Navigation.push) {
      try {
        Navigation.push("L2DViewer", {
          render: function () {
            return React.createElement(L2DViewerScreen, {
              onClose: function () {
                Navigation.pop();
              },
            });
          },
        });
        return;
      } catch (e) {
        console.log("[BlueArchiveL2D] Navigation.push error:", e);
      }
    }

    Linking.openURL(storage.viewerBaseUrl);
  }

  var styles = StyleSheet.create({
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

  return {
    onLoad: function () {
      unregisterCommand = commands.registerCommand({
        name: "l2d",
        displayName: "l2d",
        description: "Open the Blue Archive Live2D viewer",
        displayDescription: "Open the Blue Archive Live2D viewer",
        applicationId: "-1",
        inputType: 1,
        type: 1,
        execute: function () {
          launchViewer();
        },
      });
    },

    onUnload: function () {
      if (unregisterCommand) unregisterCommand();
    },

    settings: function () {
      var urlState = React.useState(storage.viewerBaseUrl);
      var url = urlState[0];
      var setUrl = urlState[1];

      var modalState = React.useState(false);
      var showModal = modalState[0];
      var setShowModal = modalState[1];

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
          "Status: WebView=" +
            (WebView ? "Found" : "Missing") +
            " | Nav=" +
            (Navigation ? "Found" : "Missing")
        ),
        React.createElement(TextInput, {
          style: styles.input,
          value: url,
          onChangeText: function (val) {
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
            onPress: function () {
              setShowModal(true);
            },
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
                onRequestClose: function () {
                  setShowModal(false);
                },
              },
              React.createElement(L2DViewerScreen, {
                onClose: function () {
                  setShowModal(false);
                },
              })
            )
          : null
      );
    },
  };
})()
