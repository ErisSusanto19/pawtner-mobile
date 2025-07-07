import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import TopBar from "../../components/TopBar/TopBar";

const SettingRow = ({ label, description, value, onValueChange }) => (
  <View style={styles.row}>
    <View style={styles.textContainer}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
    <Switch
      trackColor={{ false: colors.textSecondary, true: colors.alertPositive }}
      thumbColor={value ? colors.appBackground : colors.appBackground}
      ios_backgroundColor={colors.textSecondary}
      onValueChange={onValueChange}
      value={value}
    />
  </View>
);

const NotificationSettingsScreen = ({ navigation }) => {
  const [orderStatus, setOrderStatus] = useState(true);
  const [pawscription, setPawscription] = useState(true);
  const [promotions, setPromotions] = useState(false);

  // TODO: Create API call to update these settings on the backend
  const handleValueChange = (setter, value) => {
    console.log(`Setting changed to: ${value}. Need to call API.`);
    setter(value);
  };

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
        centerComponent={<Text style={styles.headerTitle}>Notifications</Text>}
      />
      <View style={styles.container}>
        <Text style={styles.sectionHeader}>Push Notifications</Text>
        <SettingRow
          label="Order Status"
          description="Receive updates on your orders and bookings."
          value={orderStatus}
          onValueChange={(value) => handleValueChange(setOrderStatus, value)}
        />
        <SettingRow
          label="Pawscription Reminders"
          description="Get reminders for your pet's medication schedule."
          value={pawscription}
          onValueChange={(value) => handleValueChange(setPawscription, value)}
        />
        <SettingRow
          label="Promotions & News"
          description="Stay up to date with our latest offers and news."
          value={promotions}
          onValueChange={(value) => handleValueChange(setPromotions, value)}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.appBackground },
  container: { flex: 1, padding: 20 },
  headerTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
  },
  backButton: {
    backgroundColor: colors.buttonSecondaryBg,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionHeader: {
    fontFamily: "Besley_700Bold",
    fontSize: 20,
    color: colors.textBrown,
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.inputBorder,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
  },
  textContainer: {
    flex: 1,
    marginRight: 15,
  },
  label: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  description: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
  },
});

export default NotificationSettingsScreen;
