import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../constants/colors";
import ForgotPasswordModal from "../../components/modals/ForgotPasswordModal";

// --- Updated Dummy Data ---
const DUMMY_USER = {
  email: "user@email.com",
  password: "password123",
  name: "Olivia Bennett",
  is_verified: true, // <-- This user is verified
};
const UNVERIFIED_USER = {
  email: "new@email.com",
  password: "password123",
  name: "New User",
  is_verified: false, // <-- This user is not
};

const LoginScreen = () => {
  const navigation = useNavigation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isForgotPasswordModalVisible, setForgotPasswordModalVisible] =
    useState(false);

  const handleLogin = () => {
    const trimmedEmail = email.toLowerCase().trim();
    let foundUser = null;

    if (trimmedEmail === DUMMY_USER.email && password === DUMMY_USER.password) {
      foundUser = DUMMY_USER;
    } else if (
      trimmedEmail === UNVERIFIED_USER.email &&
      password === UNVERIFIED_USER.password
    ) {
      foundUser = UNVERIFIED_USER;
    }

    if (foundUser) {
      if (!foundUser.is_verified) {
        Alert.alert(
          "Account Not Verified",
          "Please check your email and complete the verification process before logging in.",
          [
            { text: "OK" },
            {
              text: "Resend Code",
              onPress: () =>
                navigation.navigate("VerifyCode", {
                  userEmail: foundUser.email,
                }),
            },
          ]
        );
        return;
      }
      login({ email: foundUser.email, name: foundUser.name });
    } else {
      Alert.alert("Login Failed", "Invalid email or password.");
    }
  };

  const handleSendResetLink = (modalEmail) => {
    setForgotPasswordModalVisible(false);
    Alert.alert(
      "Check Your Email",
      `If an account with the address ${modalEmail} exists, a password reset link has been sent.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          <Image
            source={require("../../../assets/pawtner-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.title}>Welcome back!</Text>
          <Text style={styles.subtitle}>
            Login below or{" "}
            <Text
              style={styles.linkText}
              onPress={() => navigation.navigate("Register")}
            >
              create an account
            </Text>
          </Text>

          <TextInput
            style={styles.input}
            placeholder="username/email"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <TextInput
            style={styles.input}
            placeholder="password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setForgotPasswordModalVisible(true)}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <ForgotPasswordModal
            isVisible={isForgotPasswordModalVisible}
            onClose={() => setForgotPasswordModalVisible(false)}
            onSubmit={handleSendResetLink}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  keyboardAvoidingContainer: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    backgroundColor: colors.appBackground,
    alignItems: "stretch",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  logo: {
    width: 200,
    height: 80,
    marginBottom: 60,
    alignSelf: "center",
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
  },
  linkText: {
    color: colors.textLink,
    fontFamily: "Nunito_600SemiBold",
  },
  input: {
    width: "100%",
    backgroundColor: colors.appBackground,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    letterSpacing: -0.5,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  loginButton: {
    backgroundColor: colors.buttonPrimaryBg,
    paddingVertical: 16,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 24,
  },
  loginButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 16,
    letterSpacing: -0.2,
    fontFamily: "Nunito_500Medium",
  },
  forgotPasswordText: {
    color: colors.textLink,
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    letterSpacing: -0.2,
    textAlign: "center",
    marginTop: 16,
  },
});