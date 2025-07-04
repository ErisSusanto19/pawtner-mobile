import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../constants/colors";
import ForgotPasswordModal from "../../components/modals/ForgotPasswordModal";
import ActionModal from "../../components/modals/ActionModal";
import { Ionicons } from "@expo/vector-icons";

const DUMMY_USER = {
  email: "user@email.com",
  password: "password123",
  name: "Olivia Bennett",
  is_verified: true,
};
const UNVERIFIED_USER = {
  email: "new@email.com",
  password: "password123",
  name: "New User",
  is_verified: false,
};

const LoginScreen = () => {
  const navigation = useNavigation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isForgotPasswordModalVisible, setForgotPasswordModalVisible] =
    useState(false);

  const [focusedInput, setFocusedInput] = useState(null);
  const [isPasswordVisible, setPasswordVisible] = useState(false);
  
  // State for inline error and the unverified user modal
  const [loginError, setLoginError] = useState(null);
  const [isUnverifiedModalVisible, setUnverifiedModalVisible] = useState(false);
  const [isResetSuccessModalVisible, setResetSuccessModalVisible] = useState(false);

  const passwordRef = useRef(null);

  const handleEmailChange = (text) => {
    setEmail(text);
    if (loginError) setLoginError(null);
  }

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (loginError) setLoginError(null);
  }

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
        setUnverifiedModalVisible(true);
        return;
      }
      login({ email: foundUser.email, name: foundUser.name });
    } else {
      setLoginError("Invalid email or password. Please try again.");
    }
  };

  const handleSendResetLink = (modalEmail) => {
    setForgotPasswordModalVisible(false);
    // Show a success confirmation modal after a short delay
    setTimeout(() => {
      setResetSuccessModalVisible(true);
    }, 300);
  };
  
  const unverifiedModalButtons = [
    {
      text: "Cancel",
      style: "secondary",
      onPress: () => setUnverifiedModalVisible(false),
      color: colors.alertNegative,
    },
    {
      text: "Resend Code",
      style: "primary",
      onPress: () => {
        setUnverifiedModalVisible(false);
        navigation.navigate("VerifyCode", {
          userEmail: UNVERIFIED_USER.email,
        });
      },
      color: colors.buttonPrimaryBg,
    },
  ];

  const resetSuccessModalButtons = [
      { text: "OK", style: "primary", onPress: () => setResetSuccessModalVisible(false), color: colors.alertPositive },
  ];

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
            style={[
              styles.input,
              focusedInput === "email" && styles.inputFocused,
              loginError && styles.inputError,
            ]}
            placeholder="username/email"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={handleEmailChange}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current.focus()}
            onFocus={() => setFocusedInput("email")}
            onBlur={() => setFocusedInput(null)}
          />
          <View
            style={[
              styles.inputContainer,
              focusedInput === "password" && styles.inputFocused,
              loginError && styles.inputError,
            ]}
          >
            <TextInput
              ref={passwordRef}
              style={styles.inputInner}
              placeholder="password"
              placeholderTextColor={colors.textSecondary}
              secureTextEntry={!isPasswordVisible}
              value={password}
              onChangeText={handlePasswordChange}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              onFocus={() => setFocusedInput("password")}
              onBlur={() => setFocusedInput(null)}
            />
            <TouchableOpacity
              onPress={() => setPasswordVisible(!isPasswordVisible)}
              style={styles.eyeIcon}
            >
              <Ionicons
                name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
                size={22}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          {loginError && (
              <Text style={styles.errorText}>{loginError}</Text>
          )}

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

          <ActionModal
            isVisible={isUnverifiedModalVisible}
            onClose={() => setUnverifiedModalVisible(false)}
            title="Account Not Verified"
            message="Please check your email and complete the verification process before logging in."
            buttons={unverifiedModalButtons}
          />
          
          <ActionModal
            isVisible={isResetSuccessModalVisible}
            onClose={() => setResetSuccessModalVisible(false)}
            title="Check Your Email"
            message={`If an account with the address you entered exists, a password reset link has been sent.`}
            buttons={resetSuccessModalButtons}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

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
  inputFocused: {
    borderColor: colors.accent,
    borderWidth: 1.5,
  },
  inputError: {
    borderColor: colors.alertNegative,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.appBackground,
    borderRadius: 8,
    marginBottom: 0,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  inputInner: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  eyeIcon: {
    paddingHorizontal: 16,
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
  errorText: {
    color: colors.alertNegative,
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    marginTop: 8,
    marginBottom: 8,
    textAlign: 'center'
  },
});

export default LoginScreen;