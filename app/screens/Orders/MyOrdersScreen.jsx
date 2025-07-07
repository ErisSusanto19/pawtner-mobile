import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useOrders } from "../../context/OrderContext";
import { colors } from "../../constants/colors";
import TopBar, { headerTitleStyle } from "../../components/TopBar/TopBar";
import { formatRupiah } from "../../utils/formatters";

const OrderCard = ({ order, onPress }) => (
  <View style={styles.cardContainer}>
    <View
      style={[
        styles.cardIcon,
        { backgroundColor: getStatusColor(order.status) },
      ]}
    />
    <View style={styles.cardInfo}>
      <Text style={styles.cardTitle}>{order.orderNumber}</Text>
      <Text style={styles.cardDetail}>Status: {order.status}</Text>
      <Text style={styles.cardDetail}>Total: {formatRupiah(order.total)}</Text>
      <Text style={styles.cardDetail}>Date: {order.orderDate}</Text>
    </View>
    <TouchableOpacity style={styles.detailsButton} onPress={onPress}>
      <Text style={styles.detailsButtonText}>Details</Text>
    </TouchableOpacity>
  </View>
);

const getStatusColor = (status) => {
  switch (status.toLowerCase()) {
    case "completed":
      return colors.alertPositive;
    case "cancelled":
      return colors.alertNegative;
    default:
      return colors.placeholder;
  }
};

const MyOrdersScreen = ({ navigation }) => {
  const { orders, isLoading } = useOrders();

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      );
    }

    return (
      <FlatList
        data={orders}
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
    );
  };

  // The main return for the component was misplaced. This is the correct structure.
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
        centerComponent={<Text style={headerTitleStyle}>My Orders</Text>}
        rightComponent={<View style={{ width: 40 }} />}
      />
      {renderContent()}
    </SafeAreaView>
  );
}; // <-- This closing brace was in the wrong place.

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
  // We no longer need the local headerTitle style as it's imported
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    flexGrow: 1, // Ensures empty state can center vertically
  },
  cardContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  cardIcon: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 15,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  cardDetail: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  detailsButton: {
    backgroundColor: colors.accent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "center",
  },
  detailsButtonText: {
    color: colors.buttonPrimaryText,
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 18,
    color: colors.textBrown,
    fontFamily: "Nunito_600SemiBold",
  },
});

export default MyOrdersScreen;