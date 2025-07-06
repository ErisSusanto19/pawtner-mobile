import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import ProfileForm from "../../components/ProfileForm";
import ActionModal from "../../components/modals/ActionModal"; // [MODIFIED] Import our custom modal

const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // [NEW] State to control our custom error modal
  const [isErrorModalVisible, setErrorModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const handleRegister = async (formData) => {
    setIsSubmitting(true);
    const result = await register(formData);
    setIsSubmitting(false);

    if (result.success) {
      navigation.navigate("VerifyCode", { userEmail: formData.email });
    } else {
      // [MODIFIED] Check for the specific error and show our custom modal
      const errorMessage = result.error || "An unknown error occurred.";
      if (errorMessage.toLowerCase().includes("data integrity violation")) {
        setModalMessage(
          "This email address is already registered. Please log in or use a different email."
        );
        setErrorModalVisible(true);
      } else {
        // For any other errors, we can still use a simple alert or another modal
        setModalMessage(errorMessage);
        setErrorModalVisible(true);
      }
    }
  };

  // [NEW] Button configuration for our custom modal
  const errorModalButtons = [
    {
      text: "OK",
      style: "primary",
      onPress: () => setErrorModalVisible(false),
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
              {" "}
              Enter your account details below or{" "}
              <Text
                style={styles.linkText}
                onPress={() => navigation.navigate("Login")}
              >
                log in
              </Text>
            </Text>
            <ProfileForm
              onSubmit={handleRegister}
              submitButton="Sign Up & Verify"
              isRegistering={true}
              isSubmitting={isSubmitting}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* [NEW] Add the custom modal to the layout */}
      <ActionModal
        isVisible={isErrorModalVisible}
        onClose={() => setErrorModalVisible(false)}
        title="Registration Failed"
        message={modalMessage}
        buttons={errorModalButtons}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.appBackground },
  keyboardAvoidingContainer: { flex: 1 },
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
  linkText: { color: colors.textLink, fontFamily: "Nunito_600SemiBold" },
});

export default RegisterScreen;
