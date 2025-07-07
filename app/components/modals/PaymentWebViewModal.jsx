import React from "react";
import {
  Modal,
  SafeAreaView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  ActivityIndicator,
} from "react-native";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";

const PaymentWebViewModal = ({
  isVisible,
  paymentUrl,
  onClose,
  onPaymentResult,
}) => {
  const handleNavigationStateChange = (navState) => {
    const { url } = navState;
    console.log("WebView URL changed to:", url);

    // Midtrans redirects to a finish URL that contains transaction details.
    // We check if the URL includes 'transaction_status' to detect the final redirect.
    if (url.includes("transaction_status")) {
      // Use URL to easily parse query parameters
      const urlObject = new URL(url);
      const status = urlObject.searchParams.get("transaction_status");
      const orderId = urlObject.searchParams.get("order_id");
      const statusCode = urlObject.searchParams.get("status_code");

      console.log(`Payment detected for Order ID: ${orderId}`);
      console.log(`Transaction Status: ${status}, Status Code: ${statusCode}`);

      // We successfully got the result, so we call the callback.
      onPaymentResult({ status, orderId });
      return;
    }
  };

  return (
    <Modal visible={isVisible} onRequestClose={onClose} animationType="slide">
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Complete Your Payment</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        {paymentUrl ? (
          <WebView
            source={{ uri: paymentUrl }}
            onNavigationStateChange={handleNavigationStateChange}
            startInLoadingState={true}
            renderLoading={() => (
              <ActivityIndicator
                style={styles.loader}
                size="large"
                color={colors.accent}
              />
            )}
          />
        ) : (
          <ActivityIndicator
            style={styles.loader}
            size="large"
            color={colors.accent}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.inputBorder,
    paddingHorizontal: 16,
    position: "relative",
  },
  headerTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
  },
  closeButton: {
    position: "absolute",
    right: 16,
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default PaymentWebViewModal;
