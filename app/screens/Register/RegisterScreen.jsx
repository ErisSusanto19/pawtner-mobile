import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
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

const RegisterScreen = ({ navigation }) => {
  const { verificationState, startVerificationProcess } = useAuth();

  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [address, setAddress] = useState("");

  const handleRegister = async () => {
    const trimmedEmail = email.trim();
    const errors = [];

    if (!USERNAME_REGEX.test(username))
      errors.push(
        "• Username must be 3-20 characters long and can only contain letters, numbers, and underscores."
      );
    if (!PASSWORD_REGEX.test(password))
      errors.push(
        "• Password must be at least 8 characters, with one uppercase letter, one lowercase letter, and one number."
      );
    if (password !== confirmPassword) errors.push("• Passwords do not match.");
    if (!name.trim()) errors.push("• Name is required.");

    if (errors.length > 0) {
      Alert.alert("Registration Error", errors.join("\n\n"));
      return;
    }

    const existingState = verificationState[trimmedEmail];
    if (existingState) {
      Alert.alert(
        "Verification Pending",
        `You have already started the registration process for ${trimmedEmail}. Please complete the verification.`,
        [
          {
            text: "OK",
            onPress: () =>
              navigation.navigate("VerifyCode", { userEmail: trimmedEmail }),
          },
        ]
      );
    } else {
      const userDetails = {
        name,
        username,
        password,
        address,
      };
      startVerificationProcess(trimmedEmail, userDetails);
      navigation.navigate("VerifyCode", { userEmail: trimmedEmail });
    }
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
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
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

          <TextInput
            style={styles.input}
            placeholder="name"
            placeholderTextColor={colors.textSecondary}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
          <TextInput
            style={styles.input}
            placeholder="username"
            placeholderTextColor={colors.textSecondary}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="email"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="address (optional)"
            placeholderTextColor={colors.textSecondary}
            value={address}
            onChangeText={setAddress}
          />
          <TextInput
            style={styles.input}
            placeholder="password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <TextInput
            style={styles.input}
            placeholder="confirm password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <TouchableOpacity style={styles.signupButton} onPress={handleRegister}>
            <Text style={styles.signupButtonText}>Sign up</Text>
          </TouchableOpacity>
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
  signupButton: {
    backgroundColor: colors.buttonPrimaryBg,
    paddingVertical: 16,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    marginTop: 10,
  },
  signupButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
  },
});