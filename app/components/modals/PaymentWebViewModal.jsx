import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  SafeAreaView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Alert,
} from "react-native";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";

// URL ini harus SAMA PERSIS dengan yang Anda set di backend `callbacks.finish`
const FINISH_URL = "https://pawtner.app/payment/finish";

const PaymentWebViewModal = ({
  isVisible,
  paymentUrl,
  onClose,
  onPaymentResult,
}) => {
  const [hasHandledResult, setHasHandledResult] = useState(false);
  const webViewRef = useRef(null);

  // Efek untuk mereset state saat modal ditutup/dibuka
  useEffect(() => {
    if (isVisible) {
      console.log("Opening WebView with URL:", paymentUrl);
    } else {
      // Reset state ketika modal tidak terlihat
      setHasHandledResult(false);
    }
  }, [isVisible, paymentUrl]);

  // Fungsi utama yang memantau perubahan URL
  const handleNavigationStateChange = (navState) => {
    const { url } = navState;
    console.log("WebView URL is now:", url);

    // Hentikan proses jika hasil sudah ditangani
    if (hasHandledResult) {
      return;
    }

    // [FIX UTAMA] Cek apakah URL adalah URL `finish` yang kita tentukan
    if (url && url.startsWith(FINISH_URL)) {
      console.log("SUCCESS: FINISH_URL DETECTED!", url);
      setHasHandledResult(true); // Tandai agar tidak berjalan lagi

      try {
        const urlObject = new URL(url);
        const status = urlObject.searchParams.get("transaction_status");
        const orderId = urlObject.searchParams.get("order_id");

        console.log(
          `Parsed result from finish URL: status=${status}, orderId=${orderId}`
        );

        // Kirim hasil kembali ke CheckoutScreen dan tutup modal
        onPaymentResult({ status, orderId });
        onClose(); // Tutup modal setelah berhasil
      } catch (error) {
        console.error("Failed to parse finish URL:", error);
        onPaymentResult({ status: "unknown", orderId: null });
        onClose();
      }
    }
  };

  const handleError = (syntheticEvent) => {
    const { nativeEvent } = syntheticEvent;
    console.warn("WebView error:", nativeEvent);
    if (!hasHandledResult) {
      setHasHandledResult(true);
      onPaymentResult({ status: "error", orderId: null });
      Alert.alert(
        "Error",
        "Failed to load payment page. Please check your connection and try again."
      );
      onClose();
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
            ref={webViewRef}
            source={{ uri: paymentUrl }}
            onNavigationStateChange={handleNavigationStateChange}
            onError={handleError}
            onHttpError={handleError}
            startInLoadingState={true}
            renderLoading={() => (
              <ActivityIndicator
                style={styles.loader}
                size="large"
                color={colors.accent}
              />
            )}
            // Properti penting untuk kebersihan & kompatibilitas
            cacheEnabled={false}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            thirdPartyCookiesEnabled={true}
            userAgent="Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Mobile Safari/537.36"
            // [FIX SINTAKS] Memperbaiki sintaks injectedJavaScript yang salah
            injectedJavaScript={`
              (function() {
                const meta = document.createElement('meta'); 
                meta.setAttribute('name', 'viewport'); 
                meta.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'); 
                document.getElementsByTagName('head')[0].appendChild(meta);
              })();
              true;
            `}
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
    padding: 5, // Area sentuh lebih besar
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
