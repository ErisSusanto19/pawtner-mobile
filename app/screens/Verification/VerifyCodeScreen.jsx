import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../constants/colors";

const VerifyCodeScreen = ({ route, navigation }) => {
  const { userEmail, userName } = route.params;
  const { registerAndLogin } = useAuth();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputs = useRef([]);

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

  const handleConfirm = () => {
    const enteredOtp = otp.join("");
    if (enteredOtp.length === 6) {
      Alert.alert("Success!", "Your account has been verified.", [
        {
          text: "Continue",
          onPress: () => registerAndLogin({ email: userEmail, name: userName }),
        },
      ]);
    } else {
      Alert.alert("Invalid Code", "Please enter a 6-digit code.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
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
              style={styles.otpInput}
              keyboardType="numeric"
              maxLength={1}
              onChangeText={(text) => handleChange(text, index)}
              onKeyPress={(e) => handleKeyPress(e, index)}
              ref={(ref) => (inputs.current[index] = ref)}
              value={digit}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
          <Text style={styles.confirmText}>Confirm</Text>
        </TouchableOpacity>

        <TouchableOpacity>
          <Text style={styles.resendText}>Request new code</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default VerifyCodeScreen;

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
});
