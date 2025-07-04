import React, { useState, useRef } from "react";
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
import ActionModal from "../../components/modals/ActionModal";

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const RegisterScreen = ({ navigation }) => {
  const { verificationState, startVerificationProcess } = useAuth();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isPasswordVisible, setPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);

  const [isModalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: "",
    message: "",
    buttons: [],
  });

  const usernameRef = useRef(null);
  const emailRef = useRef(null);
  const addressRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  const handleRegister = async () => {
    const trimmedEmail = email.trim();
    const errors = [];

    if (!name.trim()) {
      errors.push("Name is required.");
    }
    if (!USERNAME_REGEX.test(username)) {
      errors.push(
        "Username must be 3-20 characters and can contain letters, numbers, and underscores."
      );
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.push("A valid email address is required.");
    }
    if (!PASSWORD_REGEX.test(password)) {
      errors.push(
        "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, and a number."
      );
    }
    if (password !== confirmPassword) {
      errors.push("Passwords do not match.");
    }

    if (errors.length > 0) {
      const formattedMessage =
        errors.length === 1
          ? errors[0]
          : errors.map((error, index) => `${index + 1}. ${error}`).join("\n\n");

      setModalContent({
        title: "Registration Error",
        message: formattedMessage,
        buttons: [
          {
            text: "OK",
            style: "primary",
            onPress: () => setModalVisible(false),
            color: colors.buttonPrimaryBg,
          },
        ],
      });
      setModalVisible(true);
      return;
    }

    const existingState = verificationState[trimmedEmail];
    if (existingState) {
      setModalContent({
        title: "Verification Pending",
        message: `You have already started the registration process for ${trimmedEmail}. Please complete the verification.`,
        buttons: [
          {
            text: "OK",
            style: "primary",
            onPress: () => setModalVisible(false),
            color: colors.buttonPrimaryBg,
          },
        ],
      });
      setModalVisible(true);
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
            <Text style={styles.instructionText}>
              All fields with an asterisk (*) are required.
            </Text>

            <TextInput
              style={[
                styles.input,
                focusedInput === "name" && styles.inputFocused,
              ]}
              placeholder="name *"
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={() => usernameRef.current.focus()}
              onFocus={() => setFocusedInput("name")}
              onBlur={() => setFocusedInput(null)}
            />
            <TextInput
              ref={usernameRef}
              style={[
                styles.input,
                focusedInput === "username" && styles.inputFocused,
              ]}
              placeholder="username *"
              placeholderTextColor={colors.textSecondary}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current.focus()}
              onFocus={() => setFocusedInput("username")}
              onBlur={() => setFocusedInput(null)}
            />
            <TextInput
              ref={emailRef}
              style={[
                styles.input,
                focusedInput === "email" && styles.inputFocused,
              ]}
              placeholder="email *"
              placeholderTextColor={colors.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => addressRef.current.focus()}
              onFocus={() => setFocusedInput("email")}
              onBlur={() => setFocusedInput(null)}
            />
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
              onBlur={() => setFocusedInput(null)}
            />
            <View
              style={[
                styles.inputContainer,
                focusedInput === "password" && styles.inputFocused,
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
                returnKeyType="next"
                onSubmitEditing={() => confirmPasswordRef.current.focus()}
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

            <View
              style={[
                styles.inputContainer,
                focusedInput === "confirmPassword" && styles.inputFocused,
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
                returnKeyType="done"
                onSubmitEditing={handleRegister}
                onFocus={() => setFocusedInput("confirmPassword")}
                onBlur={() => setFocusedInput(null)}
              />
              <TouchableOpacity
                onPress={() =>
                  setConfirmPasswordVisible(!isConfirmPasswordVisible)
                }
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={
                    isConfirmPasswordVisible ? "eye-off-outline" : "eye-outline"
                  }
                  size={22}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.signupButton}
              onPress={handleRegister}
            >
              <Text style={styles.signupButtonText}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
    marginBottom: 4,
  },
  linkText: {
    color: colors.textLink,
    fontFamily: "Nunito_600SemiBold",
  },
  instructionText: {
    fontFamily: "Nunito_400Regular",
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: 20,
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
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.appBackground,
    borderRadius: 8,
    marginBottom: 16,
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
  signupButtonText: {
    color: colors.buttonPrimaryText,
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
  },
});
