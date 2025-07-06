import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { colors } from "../../constants/colors";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const ForgotPasswordModal = ({
  isVisible,
  onClose,
  onSubmit,
  isSubmitting,
}) => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);

  const handleEmailChange = (text) => {
    setEmail(text);
    if (error) {
      setError(null);
    }
  };

  const handleSubmit = () => {
    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    onSubmit(trimmedEmail);
  };

  const handleClose = () => {
    setEmail("");
    setError(null);
    onClose();
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isVisible}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable style={styles.overlay} onPress={handleClose}>
          <Pressable style={styles.modalContainer}>
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.message}>
              Enter your email address below to receive a password reset link.
            </Text>
            <View style={styles.inputGroup}>
              <TextInput
                style={[styles.input, error && styles.inputError]}
                placeholder="your.email@example.com"
                placeholderTextColor={colors.textSecondary}
                value={email}
                onChangeText={handleEmailChange}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                onSubmitEditing={handleSubmit}
              />
              {error && <Text style={styles.errorText}>{error}</Text>}
            </View>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={handleClose}
              >
                <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.button,
                  styles.primaryButton,
                  isSubmitting && styles.disabledButton,
                ]}
                onPress={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={colors.textPrimary} />
                ) : (
                  <Text style={[styles.buttonText, styles.primaryButtonText]}>
                    Send Link
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingContainer: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalContainer: {
    width: "100%",
    backgroundColor: colors.appBackground,
    borderRadius: 16,
    padding: 24,
    alignItems: "stretch",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontFamily: "Besley_700Bold",
    fontSize: 24,
    color: colors.textBrown,
    marginBottom: 12,
    textAlign: "center",
  },
  message: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 22,
  },
  inputGroup: {
    marginBottom: 24,
  },
  input: {
    width: "100%",
    backgroundColor: colors.appBackground,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    letterSpacing: -0.5,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  inputError: {
    borderColor: colors.alertNegative,
  },
  errorText: {
    color: colors.alertNegative,
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    marginTop: 6,
    paddingLeft: 4,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 8,
    marginHorizontal: 8,
    minHeight: 48,
  },
  primaryButton: {
    backgroundColor: colors.alertPositive,
  },
  secondaryButton: {
    backgroundColor: colors.alertNegative,
  },
  disabledButton: {
    backgroundColor: colors.buttonSecondaryBg,
  },
  buttonText: {
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
  },
  primaryButtonText: {
    color: colors.textPrimary,
  },
  secondaryButtonText: {
    color: colors.textPrimary,
  },
});

export default ForgotPasswordModal;
