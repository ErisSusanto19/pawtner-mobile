import React, { useState, useRef, useEffect } from "react";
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
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../constants/colors";
import ForgotPasswordModal from "../../components/modals/ForgotPasswordModal";
import ActionModal from "../../components/modals/ActionModal";
import { Ionicons } from "@expo/vector-icons";

const LoginScreen = () => {
  const navigation = useNavigation();
  const {
    login,
    forgotPassword,
    passwordResetState,
    loginWithGoogle,
    isGoogleRequestLoading,
  } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isForgotPasswordModalVisible, setForgotPasswordModalVisible] =
    useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);
  const [isPasswordVisible, setPasswordVisible] = useState(false);
  const [loginError, setLoginError] = useState(null);
  const [isResetSuccessModalVisible, setResetSuccessModalVisible] =
    useState(false);
  const [isSubmittingReset, setIsSubmittingReset] = useState(false);
  const [resetCooldown, setResetCooldown] = useState(0);

  // [NEW] State for the error modal
  const [isErrorModalVisible, setErrorModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const passwordRef = useRef(null);

  const isFormValid = email.trim() !== "" && password.trim() !== "";

  useEffect(() => {
    const emailState = passwordResetState[email] || { cooldownUntil: 0 };
    const updateTimer = () => {
      const now = Date.now();
      const remaining = Math.round((emailState.cooldownUntil - now) / 1000);
      setResetCooldown(Math.max(0, remaining));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [passwordResetState, email]);

  const handleEmailChange = (text) => {
    setEmail(text);
    if (loginError) setLoginError(null);
  };

  const handlePasswordChange = (text) => {
    setPassword(text);
    if (loginError) setLoginError(null);
  };

  const handleLogin = async () => {
    if (!isFormValid) return;

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);
    if (result.success) {
      // Navigation is handled by RootNavigator
    } else if (result.error === "unverified") {
      navigation.navigate("VerifyCode", {
        userEmail: result.userEmail,
        fromLogin: true,
      });
    } else {
      setLoginError(result.error);
    }
  };

  // [NEW] Handler for Google Login with modal feedback
  const handleGoogleLogin = async () => {
    const result = await loginWithGoogle();
    if (!result.success) {
      setModalMessage(result.error);
      setErrorModalVisible(true);
    }
    // Success is handled by RootNavigator
  };

  const handleSendResetLink = async (modalEmail) => {
    setIsSubmittingReset(true);
    await forgotPassword(modalEmail);
    setIsSubmittingReset(false);
    setForgotPasswordModalVisible(false);
    setTimeout(() => {
      setResetSuccessModalVisible(true);
    }, 300);
  };

  const resetSuccessModalButtons = [
    {
      text: "OK",
      style: "primary",
      onPress: () => setResetSuccessModalVisible(false),
      color: colors.alertPositive,
    },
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
            {" "}
            Login below or{" "}
            <Text
              style={styles.linkText}
              onPress={() => navigation.navigate("Register")}
            >
              {" "}
              create an account{" "}
            </Text>{" "}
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
          {loginError && <Text style={styles.errorText}>{loginError}</Text>}

          <TouchableOpacity
            style={[
              styles.loginButton,
              (!isFormValid || isSubmitting) && styles.disabledButton,
            ]}
            onPress={handleLogin}
            disabled={!isFormValid || isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.buttonPrimaryText} />
            ) : (
              <Text style={styles.loginButtonText}>Login</Text>
            )}
          </TouchableOpacity>

          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={[
              styles.googleButton,
              isGoogleRequestLoading && styles.disabledButton,
            ]}
            onPress={handleGoogleLogin} // [MODIFIED] Use new handler
            disabled={isGoogleRequestLoading}
          >
            <Ionicons
              name="logo-google"
              size={22}
              color={colors.buttonPrimaryText}
              style={styles.googleIcon}
            />
            <Text style={styles.googleButtonText}>Sign in with Google</Text>
          </TouchableOpacity>

          {resetCooldown > 0 ? (
            <Text style={styles.cooldownText}>
              Forgot Password? Try again in {Math.floor(resetCooldown / 60)}:
              {(resetCooldown % 60).toString().padStart(2, "0")}
            </Text>
          ) : (
            <TouchableOpacity
              onPress={() => setForgotPasswordModalVisible(true)}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>
          )}

          <ForgotPasswordModal
            isVisible={isForgotPasswordModalVisible}
            onClose={() => setForgotPasswordModalVisible(false)}
            onSubmit={handleSendResetLink}
            isSubmitting={isSubmittingReset}
          />
          <ActionModal
            isVisible={isResetSuccessModalVisible}
            onClose={() => setResetSuccessModalVisible(false)}
            title="Check Your Email"
            message={`If an account with that email exists, a password reset link has been sent.`}
            buttons={resetSuccessModalButtons}
          />
          {/* [NEW] Error modal for Google Sign-in */}
          <ActionModal
            isVisible={isErrorModalVisible}
            onClose={() => setErrorModalVisible(false)}
            title="Sign-In Failed"
            message={modalMessage}
            buttons={[
              {
                text: "OK",
                style: "primary",
                onPress: () => setErrorModalVisible(false),
                color: colors.alertNegative,
              },
            ]}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.appBackground },
  keyboardAvoidingContainer: { flex: 1 },
  container: {
    flexGrow: 1,
    backgroundColor: colors.appBackground,
    alignItems: "stretch",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  logo: { width: 200, height: 80, marginBottom: 60, alignSelf: "center" },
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
  linkText: { color: colors.textLink, fontFamily: "Nunito_600SemiBold" },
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
  inputFocused: { borderColor: colors.accent, borderWidth: 1.5 },
  inputError: { borderColor: colors.alertNegative },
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
  eyeIcon: { paddingHorizontal: 16 },
  loginButton: {
    backgroundColor: colors.buttonPrimaryBg,
    paddingVertical: 16,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginTop: 24,
    minHeight: 52,
    justifyContent: "center",
  },
  disabledButton: {
    backgroundColor: colors.buttonSecondaryBg,
  },
  loginButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 16,
    letterSpacing: -0.2,
    fontFamily: "Nunito_700Bold",
  },
  forgotPasswordText: {
    color: colors.textLink,
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    letterSpacing: -0.2,
    textAlign: "center",
    marginTop: 24,
  },
  cooldownText: {
    color: colors.textSecondary,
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
    textAlign: "center",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.inputBorder,
  },
  dividerText: {
    marginHorizontal: 10,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textSecondary,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.buttonPrimaryBg,
    borderRadius: 8,
    paddingVertical: 14,
    width: "100%",
  },
  googleIcon: {
    marginRight: 12,
  },
  googleButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
  },
});

export default LoginScreen;
