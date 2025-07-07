import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../constants/colors";

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const ProfileForm = ({
  initialValues = {},
  onSubmit,
  submitButton,
  isRegistering = false,
  isSubmitting = false,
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
  const [focusedInput, setFocusedInput] = useState(null);

  useEffect(() => {
    let newErrors = {};
    if (touched.name && !name.trim()) newErrors.name = "Name is required.";
    if (touched.email && !EMAIL_REGEX.test(email))
      newErrors.email = "A valid email address is required.";

    if (isRegistering) {
      if (touched.password && !PASSWORD_REGEX.test(password)) {
        newErrors.password =
          "Password must be 8+ chars, with uppercase, lowercase, a number, and a symbol (@$!%*?&).";
      }
      if (touched.confirmPassword && password !== confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match.";
      }
    }
    setErrors(newErrors);
  }, [name, email, password, confirmPassword, touched, isRegistering]);

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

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
      <View style={styles.inputGroup}>
        <TextInput
          placeholder="Full Name *"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            focusedInput === "name" && styles.inputFocused,
            touched.name && errors.name && styles.inputError,
          ]}
          value={name}
          onChangeText={setName}
          onFocus={() => setFocusedInput("name")}
          onBlur={() => handleBlur("name")}
        />
        {touched.name && errors.name && (
          <Text style={styles.errorText}>{errors.name}</Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        {/* [MODIFIED] Added disabledInput style when not registering */}
        <TextInput
          placeholder="Email *"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            !isRegistering && styles.disabledInput, // Apply disabled style
            focusedInput === "email" && styles.inputFocused,
            touched.email && errors.email && styles.inputError,
          ]}
          value={email}
          onChangeText={setEmail}
          onFocus={() => setFocusedInput("email")}
          onBlur={() => handleBlur("email")}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={isRegistering} // This already prevents editing
        />
        {touched.email && errors.email && (
          <Text style={styles.errorText}>{errors.email}</Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <TextInput
          placeholder="Phone Number"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            focusedInput === "phone" && styles.inputFocused,
          ]}
          value={phone}
          onChangeText={setPhone}
          onFocus={() => setFocusedInput("phone")}
          onBlur={() => handleBlur("phone")}
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.inputGroup}>
        <TextInput
          placeholder="Address"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            focusedInput === "address" && styles.inputFocused,
          ]}
          value={address}
          onChangeText={setAddress}
          onFocus={() => setFocusedInput("address")}
          onBlur={() => handleBlur("address")}
        />
      </View>

      {isRegistering && (
        <>
          <View style={styles.inputGroup}>
            <View
              style={[
                styles.inputContainer,
                focusedInput === "password" && styles.inputFocused,
                touched.password && errors.password && styles.inputError,
              ]}
            >
              <TextInput
                placeholder="Password *"
                placeholderTextColor={colors.textSecondary}
                style={styles.inputInner}
                secureTextEntry={!isPasswordVisible}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedInput("password")}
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
          </View>

          <View style={styles.inputGroup}>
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
                placeholder="Confirm Password *"
                placeholderTextColor={colors.textSecondary}
                style={styles.inputInner}
                secureTextEntry={!isConfirmPasswordVisible}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                onFocus={() => setFocusedInput("confirmPassword")}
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
          </View>
        </>
      )}

      <TouchableOpacity
        style={[
          styles.button,
          (!isFormValid || isSubmitting) && styles.disabledButton,
        ]}
        onPress={handleSubmit}
        disabled={!isFormValid || isSubmitting}
      >
        {isSubmitting ? (
          <ActivityIndicator color={colors.buttonPrimaryText} />
        ) : (
          <Text style={styles.buttonText}>{submitButton}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  inputGroup: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: colors.appBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: 16,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
  },
  // [NEW] Style for disabled inputs
  disabledInput: {
    backgroundColor: colors.buttonSecondaryBg,
    color: colors.textSecondary,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.appBackground,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    paddingRight: 12,
  },
  inputInner: {
    flex: 1,
    padding: 16,
    fontSize: 15,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
  },
  inputFocused: {
    borderColor: colors.accent,
    borderWidth: 1.5,
  },
  inputError: {
    borderColor: colors.alertNegative,
  },
  errorText: {
    color: colors.alertNegative,
    fontSize: 13,
    marginTop: 6,
    paddingLeft: 4,
    fontFamily: "Nunito_400Regular",
  },
  button: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
    minHeight: 52,
    justifyContent: "center",
  },
  buttonText: {
    color: colors.buttonPrimaryText,
    fontWeight: "bold",
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
  },
  disabledButton: {
    backgroundColor: colors.buttonSecondaryBg,
  },
});

export default ProfileForm;
