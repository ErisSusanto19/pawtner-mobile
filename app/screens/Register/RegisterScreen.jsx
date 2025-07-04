import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const RegisterScreen = ({ navigation }) => {
  const { verificationState, startVerificationProcess } = useAuth();

  // Form fields state
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // UI and validation state
  const [isPasswordVisible, setPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const usernameRef = useRef(null);
  const emailRef = useRef(null);
  const addressRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  // Real-time validation logic
  useEffect(() => {
    const validateFields = () => {
      let newErrors = {};

      if (touched.name && !name.trim()) {
        newErrors.name = "Name is required.";
      }

      if (touched.username && !USERNAME_REGEX.test(username)) {
        newErrors.username =
          "Username must be 3-20 characters (letters, numbers, _).";
      }

      if (touched.email && !EMAIL_REGEX.test(email)) {
        newErrors.email = "A valid email address is required.";
      }

      if (touched.password && !PASSWORD_REGEX.test(password)) {
        newErrors.password =
          "Password must be 8+ chars, with uppercase, lowercase, and a number.";
      }

      if (touched.confirmPassword && password !== confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match.";
      }
      setErrors(newErrors);
    };

    validateFields();
  }, [name, username, email, password, confirmPassword, touched]);

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleRegister = async () => {
    const trimmedEmail = email.trim();
    const userDetails = {
      name,
      username,
      password,
      address,
    };
    startVerificationProcess(trimmedEmail, userDetails);
    navigation.navigate("VerifyCode", { userEmail: trimmedEmail });
  };

  const isFormValid =
    Object.keys(errors).length === 0 &&
    name.trim() &&
    username.trim() &&
    email.trim() &&
    password.trim() &&
    confirmPassword.trim();

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          bounces={false}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons
                name="arrow-back"
                size={24}
                color={colors.textPrimary}
              />
            </TouchableOpacity>

            <Text style={styles.title}>Create an account</Text>
            <Text style={styles.subtitle}>
              Enter your account details below or{" "}
              <Text
                style={styles.linkText}
                onPress={() => navigation.navigate("Login")}
              >
                log in
              </Text>
            </Text>

            {/* Name Input */}
            <View style={styles.formGroup}>
              <TextInput
                style={[
                  styles.input,
                  focusedInput === "name" && styles.inputFocused,
                  touched.name && errors.name && styles.inputError,
                ]}
                placeholder="name *"
                placeholderTextColor={colors.textSecondary}
                value={name}
                onChangeText={setName}
                onBlur={() => handleBlur("name")}
                autoCapitalize="words"
                returnKeyType="next"
                onSubmitEditing={() => usernameRef.current.focus()}
                onFocus={() => setFocusedInput("name")}
              />
              {touched.name && errors.name && (
                <Text style={styles.errorText}>{errors.name}</Text>
              )}
            </View>

            {/* Username Input */}
            <View style={styles.formGroup}>
              <TextInput
                ref={usernameRef}
                style={[
                  styles.input,
                  focusedInput === "username" && styles.inputFocused,
                  touched.username && errors.username && styles.inputError,
                ]}
                placeholder="username *"
                placeholderTextColor={colors.textSecondary}
                value={username}
                onChangeText={setUsername}
                onBlur={() => handleBlur("username")}
                autoCapitalize="none"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current.focus()}
                onFocus={() => setFocusedInput("username")}
              />
              {touched.username && errors.username && (
                <Text style={styles.errorText}>{errors.username}</Text>
              )}
            </View>

            {/* Email Input */}
            <View style={styles.formGroup}>
              <TextInput
                ref={emailRef}
                style={[
                  styles.input,
                  focusedInput === "email" && styles.inputFocused,
                  touched.email && errors.email && styles.inputError,
                ]}
                placeholder="email *"
                placeholderTextColor={colors.textSecondary}
                value={email}
                onChangeText={setEmail}
                onBlur={() => handleBlur("email")}
                keyboardType="email-address"
                autoCapitalize="none"
                returnKeyType="next"
                onSubmitEditing={() => addressRef.current.focus()}
                onFocus={() => setFocusedInput("email")}
              />
              {touched.email && errors.email && (
                <Text style={styles.errorText}>{errors.email}</Text>
              )}
            </View>

            {/* Address Input */}
            <View style={styles.formGroup}>
              <TextInput
                ref={addressRef}
                style={[
                  styles.input,
                  focusedInput === "address" && styles.inputFocused,
                ]}
                placeholder="address (optional)"
                placeholderTextColor={colors.textSecondary}
                value={address}
                onChangeText={setAddress}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current.focus()}
                onFocus={() => setFocusedInput("address")}
              />
            </View>

            {/* Password Input */}
            <View style={styles.formGroup}>
              <View
                style={[
                  styles.inputContainer,
                  focusedInput === "password" && styles.inputFocused,
                  touched.password && errors.password && styles.inputError,
                ]}
              >
                <TextInput
                  ref={passwordRef}
                  style={styles.inputInner}
                  placeholder="password *"
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry={!isPasswordVisible}
                  value={password}
                  onChangeText={setPassword}
                  onBlur={() => handleBlur("password")}
                  returnKeyType="next"
                  onSubmitEditing={() => confirmPasswordRef.current.focus()}
                  onFocus={() => setFocusedInput("password")}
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
              {touched.password && errors.password && (
                <Text style={styles.errorText}>{errors.password}</Text>
              )}
            </View>

            {/* Confirm Password Input */}
            <View style={styles.formGroup}>
              <View
                style={[
                  styles.inputContainer,
                  focusedInput === "confirmPassword" && styles.inputFocused,
                  touched.confirmPassword &&
                    errors.confirmPassword &&
                    styles.inputError,
                ]}
              >
                <TextInput
                  ref={confirmPasswordRef}
                  style={styles.inputInner}
                  placeholder="confirm password *"
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry={!isConfirmPasswordVisible}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  onBlur={() => handleBlur("confirmPassword")}
                  returnKeyType="done"
                  onSubmitEditing={handleRegister}
                  onFocus={() => setFocusedInput("confirmPassword")}
                />
                <TouchableOpacity
                  onPress={() =>
                    setConfirmPasswordVisible(!isConfirmPasswordVisible)
                  }
                  style={styles.eyeIcon}
                >
                  <Ionicons
                    name={
                      isConfirmPasswordVisible
                        ? "eye-off-outline"
                        : "eye-outline"
                    }
                    size={22}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
              {touched.confirmPassword && errors.confirmPassword && (
                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.signupButton,
                !isFormValid && styles.disabledButton,
              ]}
              onPress={handleRegister}
              disabled={!isFormValid}
            >
              <Text
                style={[
                  styles.signupButtonText,
                  !isFormValid && styles.disabledButtonText,
                ]}
              >
                Sign up
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default RegisterScreen;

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
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingVertical: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.inputBackground,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    alignSelf: "flex-start",
  },
  title: {
    fontSize: 32,
    fontFamily: "Besley_700Bold",
    color: colors.textTitle,
    letterSpacing: -2,
    textAlign: "left",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    color: colors.textPrimary,
    letterSpacing: -0.2,
    textAlign: "left",
    marginBottom: 20,
  },
  linkText: {
    color: colors.textLink,
    fontFamily: "Nunito_600SemiBold",
  },
  formGroup: {
    marginBottom: 16,
  },
  input: {
    width: "100%",
    backgroundColor: colors.appBackground,
    paddingVertical: 18, // Increased height
    paddingHorizontal: 16,
    borderRadius: 8,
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
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  inputInner: {
    flex: 1,
    paddingVertical: 18, // Increased height
    paddingHorizontal: 16,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  eyeIcon: {
    paddingHorizontal: 16,
  },
  signupButton: {
    backgroundColor: colors.buttonPrimaryBg,
    paddingVertical: 16,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: colors.buttonSecondaryBg,
  },
  signupButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
  },
  disabledButtonText: {
    color: colors.textSecondary,
  },
  errorText: {
    color: colors.alertNegative,
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    marginTop: 6,
    paddingLeft: 4,
  },
});