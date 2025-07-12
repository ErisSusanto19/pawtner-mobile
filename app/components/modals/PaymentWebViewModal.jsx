import React, { useEffect, useRef } from "react";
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

const FINISH_URL_BASE = "https://pawtner.app/payment/finish";

const PaymentWebViewModal = ({
  isVisible,
  paymentUrl,
  onClose,
  onPaymentResult,
}) => {
  const webViewRef = useRef(null);
  const hasHandledResult = useRef(false); // Use ref to persist across re-renders without causing them

  useEffect(() => {
    if (isVisible) {
      hasHandledResult.current = false; // Reset on modal open
    } else {
      // When modal is closing, if no result has been handled, treat as pending
      if (!hasHandledResult.current) {
        console.log("Modal closed by user, treating as pending.");
        onPaymentResult({ status: "pending", orderId: null });
      }
    }
  }, [isVisible]);

  const handleNavigationStateChange = (navState) => {
    const { url } = navState;
    if (hasHandledResult.current) return;

    if (url && url.startsWith(FINISH_URL_BASE)) {
      hasHandledResult.current = true;
      try {
        const urlObject = new URL(url);
        const status = urlObject.searchParams.get("transaction_status");
        const orderId = urlObject.searchParams.get("order_id");
        onPaymentResult({ status, orderId });
      } catch (error) {
        console.error("Failed to parse finish URL:", error);
        onPaymentResult({ status: "unknown", orderId: null });
      }
      onClose(); // Close modal after handling result
    }
  };

  const handleClose = () => {
    if (!hasHandledResult.current) {
      hasHandledResult.current = true;
      onPaymentResult({ status: "pending", orderId: null });
    }
    onClose();
  };

  return (
    <Modal visible={isVisible} onRequestClose={handleClose} animationType="slide">
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Complete Your Payment</Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {paymentUrl ? (
          <WebView
            ref={webViewRef}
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
            cacheEnabled={false}
          />
        ) : (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Payment URL not available.</Text>
          </View>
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
    padding: 5,
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 20,
  },
});

export default PaymentWebViewModal;
