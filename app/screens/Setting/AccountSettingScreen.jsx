import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../context/AuthContext";
import { colors } from "../../constants/colors";
import TopBar from "../../components/TopBar/TopBar";
import ActionModal from "../../components/modals/ActionModal";

const MenuItem = ({ iconName, text, onPress, isDestructive = false }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View
      style={[
        styles.iconContainer,
        isDestructive && styles.destructiveIconContainer,
      ]}
    >
      <Ionicons
        name={iconName}
        size={22}
        color={isDestructive ? colors.accent : colors.iconBrown}
      />
    </View>
    <Text
      style={[styles.menuItemText, isDestructive && styles.destructiveText]}
    >
      {text}
    </Text>
    <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
  </TouchableOpacity>
);

const AccountSettingScreen = () => {
  const navigation = useNavigation();
  const { logout, deleteAccount } = useAuth();

  const [isWarningModalVisible, setWarningModalVisible] = useState(false);
  const [isReAuthModalVisible, setReAuthModalVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: logout, style: "destructive" },
    ]);
  };

  const handleDeletePress = () => {
    setWarningModalVisible(true);
  };

  const handleFinalDeletion = async () => {
    const result = await deleteAccount(password);
    if (result.success) {
      setReAuthModalVisible(false);
      Alert.alert(
        "Account Deleted",
        "Your account and all associated data have been deleted."
      );
    } else {
      setAuthError(result.error || "An unknown error occurred.");
    }
  };

  const warningModalButtons = [
    {
      text: "Cancel",
      style: "secondary",
      onPress: () => setWarningModalVisible(false),
    },
    {
      text: "Continue",
      style: "primary",
      color: colors.alertNegative,
      onPress: () => {
        setWarningModalVisible(false);
        setReAuthModalVisible(true);
        setAuthError("");
        setPassword("");
      },
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopBar
        leftComponent={
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        }
        centerComponent={<Text style={styles.headerTitle}>Settings</Text>}
      />
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preferences</Text>
          <MenuItem
            iconName="notifications-outline"
            text="Notifications"
            onPress={() => navigation.navigate("NotificationSettings")}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Security</Text>
          <MenuItem
            iconName="lock-closed-outline"
            text="Change Password"
            onPress={() => navigation.navigate("ChangePassword")}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account Actions</Text>
          <MenuItem
            iconName="log-out-outline"
            text="Logout"
            onPress={handleLogout}
          />
          <View style={styles.divider} />
          <MenuItem
            iconName="trash-bin-outline"
            text="Delete Account"
            onPress={handleDeletePress}
            isDestructive={true}
          />
        </View>
      </View>

      <ActionModal
        isVisible={isWarningModalVisible}
        onClose={() => setWarningModalVisible(false)}
        title="Delete Your Account?"
        message="This action is permanent. Before proceeding, you will be asked to re-enter your password."
        buttons={warningModalButtons}
      />

      <Modal
        transparent={true}
        visible={isReAuthModalVisible}
        onRequestClose={() => setReAuthModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.reAuthModalContainer}>
            <Text style={styles.modalTitle}>For Your Security</Text>
            <Text style={styles.modalMessage}>
              Please enter your password to confirm account deletion.
            </Text>
            <TextInput
              style={[styles.passwordInput, authError && styles.inputError]}
              placeholder="Password"
              placeholderTextColor={colors.textSecondary}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
            />
            {authError ? (
              <Text style={styles.errorText}>{authError}</Text>
            ) : null}
            <View style={styles.reAuthButtonContainer}>
              <TouchableOpacity
                style={styles.modalButtonSecondary}
                onPress={() => setReAuthModalVisible(false)}
              >
                <Text style={styles.modalButtonSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButtonDestructive}
                onPress={handleFinalDeletion}
              >
                <Text style={styles.modalButtonPrimaryText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.appBackground },
  container: { flex: 1, padding: 30 },
  // backButton: {
  //   backgroundColor: colors.buttonSecondaryBg,
  //   width: 40,
  //   height: 40,
  //   borderRadius: 20,
  //   justifyContent: "center",
  //   alignItems: "center",
  // },
  headerTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  cardTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textBrown,
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.buttonSecondaryBg,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  menuItemText: {
    flex: 1,
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  destructiveIconContainer: {
    backgroundColor: "#FFE9E7",
  },
  destructiveText: {
    color: colors.accent,
  },
  divider: {
    height: 1,
    backgroundColor: colors.buttonSecondaryBg,
    marginVertical: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(248, 249, 250, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  reAuthModalContainer: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 24,
    width: "100%",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  modalTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 22,
    color: colors.textBrown,
    textAlign: "center",
    marginBottom: 12,
  },
  modalMessage: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
    color: colors.textPrimary,
  },
  passwordInput: {
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  inputError: { borderColor: colors.alertNegative },
  errorText: {
    color: colors.alertNegative,
    textAlign: "center",
    marginBottom: 16,
  },
  reAuthButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  modalButtonSecondary: {
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 8,
    alignItems: "center",
    backgroundColor: colors.alertPositive,
  },
  modalButtonSecondaryText: {
    fontFamily: "Nunito_700Bold",
    color: colors.textPrimary,
    fontSize: 16,
  },
  modalButtonDestructive: {
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginLeft: 8,
    backgroundColor: colors.alertNegative,
    alignItems: "center",
  },
  modalButtonPrimaryText: {
    fontFamily: "Nunito_700Bold",
    color: colors.buttonPrimaryText,
    fontSize: 16,
  },
});

export default AccountSettingScreen;
