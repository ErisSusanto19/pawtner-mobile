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
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import ProfileForm from "../../components/ProfileForm";

const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (formData) => {
    setIsSubmitting(true);
    const result = await register(formData);
    setIsSubmitting(false);

    if (result.success) {
      // Use the email directly from the form data that was just submitted.
      // This is more reliable than depending on the result object's structure.
      navigation.navigate("VerifyCode", { userEmail: formData.email });
    } else {
      Alert.alert("Registration Failed", result.error);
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