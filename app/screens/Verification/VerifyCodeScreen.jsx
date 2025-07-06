import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import ActionModal from "../../components/modals/ActionModal";

const RESEND_LIMIT = 2;

const VerifyCodeScreen = ({ route, navigation }) => {
  const { userEmail, fromLogin } = route.params; // <-- Add fromLogin
  const {
    verificationState,
    resendVerificationCode,
    resetVerificationState,
    verifyCode,
  } = useAuth();

  // ... (keep all other useState and useRef hooks the same)
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [displayTimer, setDisplayTimer] = useState(0);
  const [isConfirming, setIsConfirming] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);
  const [isModalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: "",
    message: "",
    buttons: [],
  });
  const inputs = useRef([]);

  const currentState = verificationState[userEmail] || {
    attempts: 0,
    cooldownUntil: 0,
  };
  const { attempts, cooldownUntil } = currentState;

  // THIS IS THE NEW LOGIC BLOCK
  useEffect(() => {
    // If we came here from the login screen, it means we need to resend the code.
    if (fromLogin) {
      handleResend();
    }
  }, [fromLogin]); // This effect runs only when the component mounts with this prop.

  useEffect(() => {
    const updateTimer = () => {
      const now = Date.now();
      const remainingTime = Math.round((cooldownUntil - now) / 1000);
      setDisplayTimer(Math.max(0, remainingTime));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [cooldownUntil]);

  const handleChange = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 5) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handleConfirm = async () => {
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 6) {
      setModalContent({
        title: "Invalid Code",
        message: "Please enter all 6 digits of the verification code.",
        buttons: [
          {
            text: "OK",
            style: "primary",
            color: colors.alertNegative,
            onPress: () => setModalVisible(false),
          },
        ],
      });
      setModalVisible(true);
      return;
    }

    setIsConfirming(true);
    const result = await verifyCode(userEmail, enteredOtp);
    setIsConfirming(false);

    if (result.success) {
      setModalContent({
        title: "Verification Successful",
        message: "Your account is ready. Please log in to continue.",
        buttons: [
          {
            text: "Go to Login",
            style: "primary",
            color: colors.alertPositive,
            onPress: () => {
              setModalVisible(false);
              navigation.navigate("Login");
            },
          },
        ],
      });
    } else {
      setModalContent({
        title: "Verification Failed",
        message:
          result.error ||
          "The code you entered is incorrect. Please try again.",
        buttons: [
          {
            text: "OK",
            style: "primary",
            color: colors.alertNegative,
            onPress: () => setModalVisible(false),
          },
        ],
      });
    }
    setModalVisible(true);
  };

  const handleResend = async () => {
    const result = await resendVerificationCode(userEmail);
    // We only show the modal if the user manually triggers the resend, not on auto-send from login
    if (!fromLogin) {
      if (result.success) {
        setModalContent({
          title: "Code Sent",
          message: `A new verification code has been sent to ${userEmail}.`,
          buttons: [
            {
              text: "OK",
              style: "primary",
              color: colors.alertPositive,
              onPress: () => setModalVisible(false),
            },
          ],
        });
      } else {
        setModalContent({
          title: "Error",
          message:
            result.error ||
            "Could not send a new code. Please try again later.",
          buttons: [
            {
              text: "OK",
              style: "primary",
              color: colors.alertNegative,
              onPress: () => setModalVisible(false),
            },
          ],
        });
      }
      setModalVisible(true);
    }
  };

  const handleRepeatRegistration = () => {
    resetVerificationState(userEmail);
    navigation.navigate("Register");
  };

  const renderResendComponent = () => {
    if (attempts >= RESEND_LIMIT) {
      return (
        <Text style={styles.disabledResendText}>
          Resend limit reached. Please contact support or{"\n"}
          <Text style={styles.resendText} onPress={handleRepeatRegistration}>
            try registering again
          </Text>
          {" with a different email."}
        </Text>
      );
    }

    if (displayTimer > 0) {
      return (
        <Text style={styles.disabledResendText}>
          Request new code in {displayTimer}s
        </Text>
      );
    }

    return (
      <TouchableOpacity onPress={handleResend}>
        <Text style={styles.resendText}>Request new code</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        <Text style={styles.title}>Verify your account</Text>
        <Text style={styles.subtitle}>
          Enter the 6-digit PIN code sent to your email{"\n"}
          <Text style={styles.emailText}>{userEmail}</Text>
        </Text>

        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              style={[
                styles.otpInput,
                focusedInput === index && styles.otpInputFocused,
              ]}
              keyboardType="numeric"
              maxLength={1}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              ref={(ref) => (inputs.current[index] = ref)}
              value={digit}
              onFocus={() => setFocusedInput(index)}
              onBlur={() => setFocusedInput(null)}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.confirmButton}
          onPress={handleConfirm}
          disabled={isConfirming}
        >
          {isConfirming ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.confirmText}>Confirm</Text>
          )}
        </TouchableOpacity>

        {renderResendComponent()}
      </KeyboardAvoidingView>
      <ActionModal
        isVisible={isModalVisible}
        onClose={() => setModalVisible(false)}
        title={modalContent.title}
        message={modalContent.message}
        buttons={modalContent.buttons}
      />
    </SafeAreaView>
  );
};

// ... (keep the styles the same)
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
    alignItems: "stretch",
    justifyContent: "flex-start",
    paddingHorizontal: 30,
    paddingTop: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.inputBackground,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontFamily: "Besley_700Bold",
    color: colors.textTitle,
    letterSpacing: -2,
    textAlign: "left",
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    color: colors.textPrimary,
    letterSpacing: -0.2,
    textAlign: "left",
    marginBottom: 25,
    lineHeight: 24,
  },
  emailText: {
    color: colors.textLink,
    fontFamily: "Nunito_600SemiBold",
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  otpInput: {
    width: 48,
    height: 55,
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    textAlign: "center",
    fontSize: 22,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textPrimary,
  },
  otpInputFocused: {
    borderColor: colors.accent,
    borderWidth: 1.5,
  },
  confirmButton: {
    backgroundColor: colors.buttonPrimaryBg,
    paddingVertical: 16,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 24,
  },
  confirmText: {
    color: colors.buttonPrimaryText,
    fontSize: 16,
    letterSpacing: -0.2,
    fontFamily: "Nunito_500Medium",
  },
  resendText: {
    color: colors.textLink,
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    letterSpacing: -0.2,
    textAlign: "center",
    marginTop: 16,
  },
  disabledResendText: {
    color: colors.textSecondary,
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    letterSpacing: -0.2,
    textAlign: "center",
    marginTop: 16,
    lineHeight: 22,
  },
});
export default VerifyCodeScreen;
