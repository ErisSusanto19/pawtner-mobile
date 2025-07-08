import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatRupiah } from "../../utils/formatters";

const colors = {
  background: "#F8F9FA",
  textPrimary: "#495057",
  textSecondary: "#6F4E37",
  textMuted: "#6c757d",
  accent: "#E98074",
  buttonSecondary: "#E0E6EB",
  iconBg: "#E9ECEF",
  detailsButton: "#C3D3E0",
};

const InfoRow = ({ iconName, title, value, valueColor }) => (
  <View style={styles.infoRow}>
    <View style={styles.iconContainer}>
      <Ionicons name={iconName} size={24} color={colors.textSecondary} />
    </View>
    <View style={styles.textContainer}>
      <Text style={styles.infoTitle}>{title}</Text>
      <Text
        style={[styles.infoValue, { color: valueColor || colors.textPrimary }]}
      >
        {value}
      </Text>
    </View>
  </View>
);

const OrderSuccessScreen = ({ route, navigation }) => {
  const { orderData } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require("../../../assets/pawtner-logo.png")}
          style={styles.logo}
          contentFit="contain"
        />

        <Text style={styles.mainTitle}>Thank you for your order!</Text>
        <Text style={styles.subtitle}>
          Your order has been placed and is on its way. You'll receive a
          confirmation email shortly with tracking information.
        </Text>

        <InfoRow
          iconName="pricetag-outline"
          title="Order Number"
          value={orderData.orderNumber}
          valueColor={colors.accent}
        />
        <InfoRow
          iconName="chatbox-ellipses-outline"
          title="Order Amount"
          value={formatRupiah(orderData.total)}
          valueColor={colors.accent}
        />
        <InfoRow
          iconName="bus-outline"
          title="Delivery"
          value="Estimated Delivery: 2-3 business days"
          valueColor={colors.accent}
        />
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => navigation.navigate("Main", { screen: "Home" })}
        >
          <Text style={styles.homeButtonText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() => navigation.replace("OrderDetails", { orderData })}
        >
          <Text style={styles.detailsButtonText}>Order details</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  logo: {
    width: 200,
    height: 60,
    marginBottom: 40,
    marginTop: 50,
  },
  mainTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 28,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 16,
  },
  subtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 40,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 25,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 15,
    backgroundColor: colors.iconBg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
  },
  textContainer: {
    flex: 1,
  },
  infoTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textSecondary,
  },
  infoValue: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    marginTop: 2,
    color: colors.textPrimary,
  },
  footer: {
    flexDirection: "row",
    padding: 20,
    justifyContent: "space-between",
    marginBottom: 100,
  },
  homeButton: {
    flex: 1,
    backgroundColor: colors.accent,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginRight: 10,
  },
  homeButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textSecondary,
  },
  detailsButton: {
    flex: 1,
    backgroundColor: colors.detailsButton,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginLeft: 10,
  },
  detailsButtonText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textSecondary,
  },
});

export default OrderSuccessScreen;
