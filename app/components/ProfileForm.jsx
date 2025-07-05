import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../constants/colors";

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const ProfileForm = ({
  initialValues = {},
  onSubmit,
  submitButtonText,
  isRegistering = false,
}) => {
  const [name, setName] = useState(initialValues.name || "");
  const [email, setEmail] = useState(initialValues.email || "");
  const [address, setAddress] = useState(initialValues.address || "");
  const [phone, setPhone] = useState(initialValues.phone_number || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isPasswordVisible, setPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    let newErrors = {};
    if (touched.name && !name.trim()) newErrors.name = "Name is required.";
    if (touched.email && !EMAIL_REGEX.test(email))
      newErrors.email = "A valid email address is required.";

    if (isRegistering) {
      if (touched.password && !PASSWORD_REGEX.test(password))
        newErrors.password =
          "Password must be 8+ chars, with uppercase, lowercase, and a number.";
      if (touched.confirmPassword && password !== confirmPassword)
        newErrors.confirmPassword = "Passwords do not match.";
    }
    setErrors(newErrors);
  }, [name, email, password, confirmPassword, touched, isRegistering]);

  const handleBlur = (field) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const handleSubmit = () => {
    const formData = { name, email, address, phone_number: phone };
    if (isRegistering) {
      formData.password = password;
    }
    onSubmit(formData);
  };

  const isFormValid = isRegistering
    ? Object.keys(errors).length === 0 &&
      name.trim() &&
      email.trim() &&
      password.trim() &&
      confirmPassword.trim()
    : Object.keys(errors).length === 0 && name.trim() && email.trim();

  return (
    <View>
      <Text style={styles.label}>Full Name *</Text>
      <TextInput
        style={[styles.input, touched.name && errors.name && styles.inputError]}
        value={name}
        onChangeText={setName}
        onBlur={() => handleBlur("name")}
      />
      {touched.name && errors.name && (
        <Text style={styles.errorText}>{errors.name}</Text>
      )}

      <Text style={styles.label}>Email *</Text>
      <TextInput
        style={[
          styles.input,
          touched.email && errors.email && styles.inputError,
        ]}
        value={email}
        onChangeText={setEmail}
        onBlur={() => handleBlur("email")}
        keyboardType="email-address"
        autoCapitalize="none"
        editable={isRegistering}
      />
      {touched.email && errors.email && (
        <Text style={styles.errorText}>{errors.email}</Text>
      )}

      <Text style={styles.label}>Phone Number</Text>
      <TextInput
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      <Text style={styles.label}>Address</Text>
      <TextInput
        style={styles.input}
        value={address}
        onChangeText={setAddress}
      />

      {isRegistering && (
        <>
          <Text style={styles.label}>Password *</Text>
          <View
            style={[
              styles.inputContainer,
              touched.password && errors.password && styles.inputError,
            ]}
          >
            <TextInput
              style={styles.inputInner}
              secureTextEntry={!isPasswordVisible}
              value={password}
              onChangeText={setPassword}
              onBlur={() => handleBlur("password")}
            />
            <TouchableOpacity
              onPress={() => setPasswordVisible(!isPasswordVisible)}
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

          <Text style={styles.label}>Confirm Password *</Text>
          <View
            style={[
              styles.inputContainer,
              touched.confirmPassword &&
                errors.confirmPassword &&
                styles.inputError,
            ]}
          >
            <TextInput
              style={styles.inputInner}
              secureTextEntry={!isConfirmPasswordVisible}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              onBlur={() => handleBlur("confirmPassword")}
            />
            <TouchableOpacity
              onPress={() =>
                setConfirmPasswordVisible(!isConfirmPasswordVisible)
              }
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
          {touched.confirmPassword && errors.confirmPassword && (
            <Text style={styles.errorText}>{errors.confirmPassword}</Text>
          )}
        </>
      )}

      <TouchableOpacity
        style={[styles.button, !isFormValid && styles.disabledButton]}
        onPress={handleSubmit}
        disabled={!isFormValid}
      >
        <Text style={styles.buttonText}>{submitButtonText}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 8,
    fontFamily: "Nunito_600SemiBold",
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: 12,
    marginBottom: 5,
    fontSize: 16,
    color: colors.textPrimary,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingRight: 12,
    marginBottom: 5,
  },
  inputInner: { flex: 1, padding: 12, fontSize: 16, color: colors.textPrimary },
  inputError: { borderColor: colors.alertNegative },
  errorText: {
    color: colors.alertNegative,
    fontSize: 13,
    marginBottom: 15,
    paddingLeft: 4,
    fontFamily: "Nunito_400Regular",
  },
  button: {
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: 30,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: colors.buttonPrimaryText,
    fontWeight: "bold",
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
  },
  disabledButton: { backgroundColor: colors.buttonSecondaryBg },
});

export default ProfileForm;
