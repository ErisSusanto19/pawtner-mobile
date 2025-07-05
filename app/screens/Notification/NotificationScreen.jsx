import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import { colors } from "../../constants/colors";
import { useBookings } from "../../context/BookingContext";
import { useOrders } from "../../context/OrderContext";
import AddReviewModal from "../../components/modals/AddReviewModal";

const initialNotificationsData = [
  {
    id: 1,
    type: "booking",
    title: "Buddy's grooming session has been confirmed!",
    links: ["See booking details"],
    isRead: false,
    targetId: "1",
  },
  {
    id: 2,
    type: "booking",
    title: "Max's training session has been completed!",
    links: ["See booking details", "Add review"],
    isRead: false,
    targetId: "1",
  },
  {
    id: 3,
    type: "order",
    title: "Your order #123456789 from Joe&Co. Petshop is completed!",
    links: ["See order details", "Add review"],
    isRead: true,
    targetId: "2",
  },
];

const NotificationItem = ({
  item,
  onPressItem,
  onAddReview,
  navigation,
}) => {
  const { title, links, isRead, targetId } = item;
  const { bookings } = useBookings();
  const { orders } = useOrders();

  const handleLinkPress = (link) => {
    onPressItem();
    if (link.includes("booking details")) {
      const booking = bookings.find((b) => b.id === targetId);
      if (booking) {
        navigation.navigate("BookingDetails", { bookingData: booking });
      }
    } else if (link.includes("order details")) {
      const order = orders.find((o) => o.id === targetId);
      if (order) {
        navigation.navigate("OrderDetails", { orderData: order });
      }
    } else if (link.includes("review")) {
      onAddReview(item);
    }
  };

  return (
    <TouchableOpacity
      onPress={onPressItem}
      style={[styles.notificationCard, !isRead && styles.unreadCard]}
    >
      {!isRead && <View style={styles.unreadDot} />}
      <Text style={styles.notificationTitle}>{title}</Text>
      <View style={styles.linkContainer}>
        {links.map((link, index) => (
          <TouchableOpacity key={index} onPress={() => handleLinkPress(link)}>
            <Text style={styles.linkText}>{link}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </TouchableOpacity>
  );
};

const NotificationsSetting = () => {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState(initialNotificationsData);

  const [isReviewModalVisible, setReviewModalVisible] = useState(false);
  const [selectedItemForReview, setSelectedItemForReview] = useState(null);

  const { bookings } = useBookings();
  const { orders } = useOrders();

  const handleOpenReviewModal = (notificationItem) => {
    let itemDetails;
    if (notificationItem.type === "booking") {
      itemDetails = bookings.find((b) => b.id === notificationItem.targetId);
    } else {
      itemDetails = orders.find((o) => o.id === notificationItem.targetId);
    }

    if (itemDetails) {
        const modalData = {
            id: itemDetails.id,
            serviceName: itemDetails.service?.name || `Order #${itemDetails.orderNumber}`,
            date: itemDetails.date || itemDetails.orderDate,
            image: itemDetails.service?.image || null
        };
        setSelectedItemForReview(modalData);
        setReviewModalVisible(true);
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

  const handleMarkAsRead = (id) => {
    setNotifications((currentNotifications) =>
      currentNotifications.map((notif) =>
        notif.id === id ? { ...notif, isRead: true } : notif
      )
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((currentNotifications) =>
      currentNotifications.map((notif) => ({ ...notif, isRead: true }))
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color="#495057" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.markAllContainer}>
        <TouchableOpacity onPress={handleMarkAllAsRead}>
          <Text style={styles.markAllText}>Mark all as read</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifications}
        renderItem={({ item }) => (
          <NotificationItem
            item={item}
            onPressItem={() => handleMarkAsRead(item.id)}
            onAddReview={handleOpenReviewModal}
            navigation={navigation}
          />
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.container}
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
  safeArea: {
    flex: 1,
    backgroundColor: colors.appBackground,
    marginTop: 30
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 20,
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
    fontFamily: "Besley_600SemiBold",
    fontSize: 24,
    color: colors.textPrimary,
    textAlign: "center",
    flex: 1,
  },
  markAllContainer: {
    paddingHorizontal: 20,
    alignItems: "flex-end",
    marginBottom: 10,
  },
  markAllText: {
    fontSize: 16,
    color: colors.textBrown,
    fontFamily: "Nunito_700Bold",
    textDecorationLine: "underline",
  },
  notificationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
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
    marginBottom: 10,
    lineHeight: 26,
    paddingRight: 15,
  },
  linkContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 5,
  },
  linkText: {
    fontSize: 16,
    color: colors.textLink,
    fontFamily: "Nunito_700Bold",
    textDecorationLine: "underline",
    marginRight: 20,
    lineHeight: 24,
  },
});

export default NotificationsSetting;
