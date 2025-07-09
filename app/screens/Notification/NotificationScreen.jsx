// pawtner-mobile-develop/app/screens/Notification/NotificationScreen.jsx
import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { useNotifications } from "../../context/NotificationContext";
import AddReviewModal from "../../components/modals/AddReviewModal";
import TopBar from "../../components/TopBar/TopBar";
import { apiGetOrderById, apiGetBookingById } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const NotificationItem = ({ item, onMarkRead, onAddReview }) => {
  const { title, body, data, isRead } = item;
  const navigation = useNavigation();

  const handleItemPress = () => {
    onMarkRead(item.id);
    if (data && data.type && data.id) {
      if (data.type === "ORDER_UPDATE" || data.type === "NEW_ORDER") {
        navigation.navigate("OrderDetails", { orderData: { id: data.id } });
      } else if (data.type === "BOOKING_UPDATE") {
        navigation.navigate("BookingDetails", { bookingData: { id: data.id } });
      }
    }
  };

  return (
    <TouchableOpacity
      onPress={handleItemPress}
      style={[styles.notificationCard, !isRead && styles.unreadCard]}
    >
      {!isRead && <View style={styles.unreadDot} />}
      <Text style={styles.notificationTitle}>{title}</Text>
      <Text style={styles.notificationBody}>{body}</Text>
      <View style={styles.linkContainer}>
        <TouchableOpacity onPress={handleItemPress}>
          <Text style={styles.linkText}>View Details</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onAddReview(item)}>
          <Text style={styles.linkText}>Add review</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const NotificationScreen = () => {
  const navigation = useNavigation();
  const { token } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications();
  const [isReviewModalVisible, setReviewModalVisible] = useState(false);
  const [selectedItemForReview, setSelectedItemForReview] = useState(null);

  const handleOpenReviewModal = async (notificationItem) => {
    if (!notificationItem.data || !notificationItem.data.id) {
      Alert.alert("Error", "No details available for this notification.");
      return;
    }

    try {
      let itemDetails;
      if (
        notificationItem.data.type === "ORDER_UPDATE" ||
        notificationItem.data.type === "NEW_ORDER"
      ) {
        const order = await apiGetOrderById(notificationItem.data.id, token);
        itemDetails = {
          id: order.id,
          serviceName: `Order #${order.orderNumber}`,
          date: new Date(order.createdAt).toLocaleDateString(),
          image: null,
        };
      } else if (notificationItem.data.type === "BOOKING_UPDATE") {
        const booking = await apiGetBookingById(
          notificationItem.data.id,
          token
        );
        itemDetails = {
          id: booking.id,
          serviceName: booking.service.name,
          date: new Date(booking.startTime).toLocaleDateString(),
          image: booking.service.imageUrl
            ? { uri: booking.service.imageUrl }
            : null,
        };
      }

      if (itemDetails) {
        setSelectedItemForReview(itemDetails);
        setReviewModalVisible(true);
      } else {
        throw new Error("Could not find details for the selected item.");
      }
    } catch (error) {
      console.error("Failed to fetch details for review:", error);
      Alert.alert(
        "Error",
        "Could not load details for review. The item may have been removed."
      );
    }
  };

  const handleCloseReviewModal = () => {
    setReviewModalVisible(false);
    setSelectedItemForReview(null);
  };

  const handleSubmitReview = (reviewData) => {
    console.log("Review Submitted:", reviewData);
    handleCloseReviewModal();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <TopBar
        leftComponent={
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#495057" />
          </TouchableOpacity>
        }
        title="Notifications"
        rightComponent={<View style={{ width: 40 }} />}
      />

      <View style={styles.markAllContainer}>
        <TouchableOpacity onPress={markAllAsRead} disabled={unreadCount === 0}>
          <Text
            style={[
              styles.markAllText,
              unreadCount === 0 && styles.markAllTextDisabled,
            ]}
          >
            Mark all as read
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifications}
        renderItem={({ item }) => (
          <NotificationItem
            item={item}
            onMarkRead={markAsRead}
            onAddReview={handleOpenReviewModal}
          />
        )}
        keyExtractor={(item, index) => item.id + index.toString()}
        contentContainerStyle={styles.container}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="notifications-off-outline"
              size={60}
              color={colors.textSecondary}
            />
            <Text style={styles.emptyText}>No notifications yet.</Text>
            <Text style={styles.emptySubText}>
              We'll let you know when something important happens.
            </Text>
          </View>
        }
      />

      {selectedItemForReview && (
        <AddReviewModal
          visible={isReviewModalVisible}
          onClose={handleCloseReviewModal}
          onSubmit={handleSubmitReview}
          orderDetails={selectedItemForReview}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.appBackground },
  container: { paddingHorizontal: 20, paddingBottom: 20, flexGrow: 1 },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E9ECEF",
    justifyContent: "center",
    alignItems: "center",
  },
  markAllContainer: {
    paddingHorizontal: 20,
    alignItems: "flex-end",
    marginBottom: 10,
    marginTop: 10,
  },
  markAllText: {
    fontSize: 16,
    color: colors.textBrown,
    fontFamily: "Nunito_700Bold",
    textDecorationLine: "underline",
  },
  markAllTextDisabled: {
    color: colors.textSecondary,
    textDecorationLine: "none",
    opacity: 0.6,
  },
  notificationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "transparent",
  },
  unreadCard: {
    backgroundColor: `${colors.alertPositive}20`,
    borderColor: colors.alertPositive,
  },
  unreadDot: {
    position: "absolute",
    top: 15,
    right: 15,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  notificationTitle: {
    fontSize: 18,
    color: colors.textPrimary,
    fontFamily: "Besley_600SemiBold",
    marginBottom: 4,
  },
  notificationBody: {
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: "Nunito_400Regular",
    lineHeight: 22,
    paddingRight: 15,
    marginBottom: 10,
  },
  linkContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 5,
    borderTopWidth: 1,
    borderTopColor: colors.buttonSecondaryBg,
    paddingTop: 10,
  },
  linkText: {
    fontSize: 16,
    color: colors.textLink,
    fontFamily: "Nunito_700Bold",
    textDecorationLine: "underline",
    marginRight: 20,
    lineHeight: 24,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 80,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 20,
    color: colors.textPrimary,
    marginTop: 16,
  },
  emptySubText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: "center",
  },
});

export default NotificationScreen;
