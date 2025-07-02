import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useOrders } from "../../context/OrderContext";

const colors = {
  background: "#F8F9FA",
  textPrimary: "#495057",
  textSecondary: "#6F4E37",
  accent: "#E98074",
  cardBg: "#FFFFFF",
  shadow: "#000000",
  backButtonBackground: "#E9ECEF",
};

const OrderCard = ({ order, onPress }) => (
  <TouchableOpacity style={styles.cardContainer} onPress={onPress}>
    <View style={styles.cardHeader}>
      <Text style={styles.orderNumber}>{order.orderNumber}</Text>
      <Text style={styles.orderDate}>{order.orderDate.split(",")[0]}</Text>
    </View>
    <View style={styles.cardBody}>
      <Text style={styles.bodyText}>Items: {order.itemCount}</Text>
      <Text style={styles.bodyText}>Total: ${order.total.toFixed(2)}</Text>
    </View>
    <View style={styles.cardFooter}>
      <Text style={[styles.status, styles.statusCompleted]}>
        {order.status}
      </Text>
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </View>
  </TouchableOpacity>
);

const MyOrdersScreen = ({ navigation }) => {
  const { orders } = useOrders(); // Get orders from context

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Orders</Text>
        <View style={{ width: 40 }} />
      </View>
      <FlatList
        data={orders} // Use the orders from context
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            onPress={() =>
              navigation.navigate("OrderDetails", { orderData: item })
            }
          />
        )}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>You have no orders yet.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 10,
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
    fontSize: 28,
    color: colors.textPrimary,
    fontFamily: "Besley_600SemiBold",
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  cardContainer: {
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  orderNumber: {
    fontFamily: "Besley_700Bold",
    fontSize: 18,
    color: colors.textSecondary,
  },
  orderDate: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textPrimary,
  },
  cardBody: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  bodyText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: colors.textPrimary,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  status: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
  },
  statusCompleted: {
    color: colors.accent,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  emptyText: {
    fontSize: 18,
    color: colors.textSecondary,
    fontFamily: "Nunito_600SemiBold",
  },
});

export default MyOrdersScreen;
