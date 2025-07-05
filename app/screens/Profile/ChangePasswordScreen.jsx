import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../constants/colors";

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const ChangePasswordScreen = () => {
  const navigation = useNavigation();
  const { user, changePassword } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isCurrentVisible, setIsCurrentVisible] = useState(false);
  const [isNewVisible, setIsNewVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  const [errors, setErrors] = useState({});
  const [focusedInput, setFocusedInput] = useState(null);

  const validate = () => {
    const newErrors = {};
    if (!currentPassword) {
      newErrors.current = "Current password is required.";
    }
    if (!PASSWORD_REGEX.test(newPassword)) {
      newErrors.new =
        "Password must be 8+ chars, with uppercase, lowercase, a number, and a symbol (@$!%*?&).";
    }
    if (newPassword !== confirmPassword) {
      newErrors.confirm = "New passwords do not match.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    const result = await changePassword(user.id, currentPassword, newPassword);
    setIsSubmitting(false);

    if (result.success) {
      Alert.alert("Success", "Your password has been changed successfully.");
      navigation.goBack();
    } else {
      setErrors({ current: result.error });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Change Password</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.inputGroup}>
          <View
            style={[
              styles.inputContainer,
              focusedInput === "current" && styles.inputFocused,
              errors.current && styles.inputError,
            ]}
          >
            <TextInput
              placeholder="Current Password"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              secureTextEntry={!isCurrentVisible}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              onFocus={() => setFocusedInput("current")}
              onBlur={() => setFocusedInput(null)}
            />
            <TouchableOpacity
              onPress={() => setIsCurrentVisible((p) => !p)}
              style={styles.eyeIcon}
            >
              <Icon
                name={isCurrentVisible ? "eye-off-outline" : "eye-outline"}
                size={22}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
          {errors.current && (
            <Text style={styles.errorText}>{errors.current}</Text>
          )}
        </View>

        <View style={styles.inputGroup}>
          <View
            style={[
              styles.inputContainer,
              focusedInput === "new" && styles.inputFocused,
              errors.new && styles.inputError,
            ]}
          >
            <TextInput
              placeholder="New Password"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              secureTextEntry={!isNewVisible}
              value={newPassword}
              onChangeText={setNewPassword}
              onFocus={() => setFocusedInput("new")}
              onBlur={() => setFocusedInput(null)}
            />
            <TouchableOpacity
              onPress={() => setIsNewVisible((p) => !p)}
              style={styles.eyeIcon}
            >
              <Icon
                name={isNewVisible ? "eye-off-outline" : "eye-outline"}
                size={22}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
          {errors.new && <Text style={styles.errorText}>{errors.new}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <View
            style={[
              styles.inputContainer,
              focusedInput === "confirm" && styles.inputFocused,
              errors.confirm && styles.inputError,
            ]}
          >
            <TextInput
              placeholder="Confirm New Password"
              placeholderTextColor={colors.textSecondary}
              style={styles.input}
              secureTextEntry={!isConfirmVisible}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              onFocus={() => setFocusedInput("confirm")}
              onBlur={() => setFocusedInput(null)}
            />
            <TouchableOpacity
              onPress={() => setIsConfirmVisible((p) => !p)}
              style={styles.eyeIcon}
            >
              <Icon
                name={isConfirmVisible ? "eye-off-outline" : "eye-outline"}
                size={22}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
          {errors.confirm && (
            <Text style={styles.errorText}>{errors.confirm}</Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color={colors.buttonPrimaryText} />
          ) : (
            <Text style={styles.saveButtonText}>Save Password</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F8F9FA" },
  container: { paddingHorizontal: 25, paddingTop: 20 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E9ECEF",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    color: colors.textPrimary,
    fontFamily: "Besley_600SemiBold",
  },
  inputGroup: { marginBottom: 15 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
  },
  input: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    fontFamily: "Nunito_400Regular",
    color: colors.textPrimary,
  },
  inputFocused: { borderColor: colors.accent, borderWidth: 1.5 },
  eyeIcon: { paddingHorizontal: 12 },
  inputError: { borderColor: colors.alertNegative },
  errorText: {
    color: colors.alertNegative,
    fontSize: 13,
    marginTop: 6,
    paddingLeft: 4,
    fontFamily: "Nunito_400Regular",
  },
  saveButton: {
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    minHeight: 52,
    justifyContent: "center",
  },
  saveButtonText: {
    color: colors.buttonPrimaryText,
    fontWeight: "bold",
    fontSize: 16,
    fontFamily: "Nunito_700Bold",
  },
});

export default ChangePasswordScreen;
