import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import TopBar from "../../components/TopBar/TopBar";
import { formatRupiah } from "../../utils/formatters";

const InfoRow = ({ label, value, valueColor }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={[styles.infoValue, { color: valueColor || colors.textPrimary }]}>
      {value}
    </Text>
  </View>
);

const DetailCard = ({ icon, title, children }) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <Ionicons name={icon} size={22} color={colors.textBrown} />
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
    <View style={styles.cardContent}>{children}</View>
  </View>
);

const OrderDetailsScreen = ({ route, navigation }) => {
  const { orderData } = route.params;

  const subtotal = orderData.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = orderData.total - subtotal;

  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        leftComponent={
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        }
        centerComponent={
          <Text style={styles.headerTitle}>Details</Text>
        }
        rightComponent={<View style={{ width: 40 }} />}
      />

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <InfoRow label="Order Number" value={orderData.orderNumber} valueColor={colors.textBrown} />
        <InfoRow label="Order Date" value={orderData.orderDate} />
        <InfoRow label="Status" value={orderData.status} valueColor={colors.accent} />
        
        <DetailCard icon="location-outline" title="Shipping Address">
          <Text style={styles.cardText}>{orderData.shippingAddress}</Text>
        </DetailCard>

        <DetailCard icon="card-outline" title="Payment Method">
          <Text style={styles.cardText}>{orderData.paymentMethod}</Text>
        </DetailCard>

        <DetailCard icon="list-outline" title="Order Summary">
          {orderData.items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemIcon}>
                <Ionicons name={item.icon || 'cube-outline'} size={24} color={colors.iconBrown} />
              </View>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemDetail}>Quantity: {item.quantity}</Text>
              </View>
              <Text style={styles.itemPrice}>{formatRupiah(item.price)}</Text>
            </View>
          ))}
          <View style={styles.summarySection}>
            <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>{formatRupiah(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Shipping</Text>
                <Text style={styles.summaryValue}>{formatRupiah(shipping)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatRupiah(orderData.total)}</Text>
            </View>
          </View>
        </DetailCard>
      </ScrollView>
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerButton}
          onPress={() => navigation.navigate("Main", { screen: "Shop" })}
        >
          <Text style={styles.footerButtonText}>Shop More</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.footerButton, styles.secondaryFooterButton]}
          onPress={() => navigation.navigate("Main", { screen: "Home" })}
        >
          <Text style={[styles.footerButtonText, styles.secondaryButtonText]}>
            Go Home
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  backButton: {
    backgroundColor: colors.buttonSecondaryBg,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: "Besley_600SemiBold",
    color: colors.textPrimary,
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 120,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  infoLabel: {
    fontFamily: "Besley_500Medium",
    fontSize: 18,
    color: colors.textPrimary,
  },
  infoValue: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 18,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.buttonSecondaryBg,
    paddingBottom: 12,
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 20,
    color: colors.textBrown,
    marginLeft: 10,
  },
  cardContent: {},
  cardText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  itemIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: colors.buttonSecondaryBg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  itemDetail: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
  },
  itemPrice: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  summarySection: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: colors.buttonSecondaryBg,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  summaryLabel: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.buttonSecondaryBg,
  },
  totalLabel: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
  },
  totalValue: {
    fontFamily: "Besley_700Bold",
    fontSize: 18,
    color: colors.textBrown,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: colors.appBackground,
    flexDirection: "row",
    justifyContent: "space-around",
  },
  footerButton: {
    backgroundColor: colors.accent,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 5,
  },
  secondaryFooterButton: {
    backgroundColor: colors.buttonSecondaryBg,
  },
  footerButtonText: {
    fontFamily: "Nunito_700Bold",
    color: "white",
    fontSize: 16,
  },
  secondaryButtonText: {
    color: colors.textPrimary,
  },
});

export default OrderDetailsScreen;