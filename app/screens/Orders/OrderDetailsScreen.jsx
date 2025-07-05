import React from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const colors = {
  background: "#F8F9FA",
  textPrimary: "#6F4E37",
  textValue: "#495057",
  accent: "#E98074",
  headerText: "#495057",
  backButtonBackground: "#E9ECEF",
};

const OrderDetailsScreen = ({ route, navigation }) => {
  const { orderData } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.headerText} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.section}>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Order Number</Text>
            <Text style={styles.value}>{orderData.orderNumber}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Order Date</Text>
            <Text style={styles.value}>{orderData.orderDate}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Status</Text>
            <Text style={styles.value}>{orderData.status}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Shipping Address</Text>
          <Text style={[styles.value, styles.addressValue]}>
            {orderData.shippingAddress}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Payment Method</Text>
          <Text style={[styles.value, styles.addressValue]}>
            {orderData.paymentMethod}
          </Text>
        </View>

        <View style={styles.summarySection}>
          <Text style={styles.label}>Order Summary</Text>
          {orderData.items.map((item) => (
            <View key={item.id} style={styles.itemContainer}>
              <Image source={item.image} style={styles.itemImage} />
              <View>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQuantity}>
                  Quantity: {item.quantity}
                </Text>
              </View>
            </View>
          ))}
        </View>
        <View style={styles.footer}>
                <TouchableOpacity
                  style={styles.homeButton}
                  onPress={() => navigation.navigate("Main", { screen: "Home" })}
                >
                  <Text style={styles.homeButtonText}>Home</Text>
                </TouchableOpacity>
              </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    marginTop: 30
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  backButton: {
    backgroundColor: colors.backButtonBackground,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 26,
    color: colors.headerText,
    fontFamily: "Besley_600SemiBold",
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    marginTop: 20
  },
  section: {
    marginBottom: 24,
    marginTop: 2
  },
  summarySection: {
    marginTop: 8,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  label: {
    fontSize: 20,
    fontFamily: "Besley_600SemiBold",
    color: colors.textPrimary,
  },
  value: {
    fontSize: 16,
    fontFamily: "Nunito_600SemiBold",
    color: colors.accent,
    textAlign: "right",
  },
  addressValue: {
    textAlign: "left",
    marginTop: 6,
    lineHeight: 22,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
  },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 15,
    backgroundColor: "#E9ECEF",
  },
  itemName: {
    fontSize: 18,
    fontFamily: "Besley_600SemiBold",
    color: colors.textValue,
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 16,
    fontFamily: "Nunito_500Medium",
    color: colors.textPrimary,
  },
  footer: {
    flexDirection: "row",
    padding: 20,
    justifyContent: "space-between",
    marginBottom: 100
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
});

export default OrderDetailsScreen;
