import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome5";
import { useAuth } from "../../context/AuthContext";
import { apiGetBookingById } from "../../services/api";

const colors = {
  background: "#F8F9FA",
  textPrimary: "#495057",
  textSecondary: "#6F4E37",
  textMuted: "#6c757d",
  accent: "#E98074",
  buttonSecondary: "#E0E6EB",
  iconBg: "#E9ECEF",
};

const InfoRow = ({ iconName, title, value, valueColor, children }) => (
  <View style={styles.infoRow}>
    <View style={styles.iconContainer}>
      <Icon name={iconName} size={22} color={colors.textSecondary} />
    </View>
    <View style={styles.textContainer}>
      <Text style={styles.infoTitle}>{title}</Text>
      {value ? (
        <Text
          style={[
            styles.infoValue,
            { color: valueColor || colors.textPrimary },
          ]}
        >
          {value}
        </Text>
      ) : (
        children
      )}
    </View>
  </View>
);

const BookingSuccessScreen = ({ route, navigation }) => {
  const { bookingId } = route.params;
  const { token } = useAuth();
  const [bookingData, setBookingData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      if (!bookingId || !token) {
        setLoading(false);
        return;
      }
      try {
        const data = await apiGetBookingById(bookingId, token);
        setBookingData(data);
      } catch (error) {
        console.error("Failed to fetch booking details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId, token]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator
          size="large"
          color={colors.accent}
          style={{ flex: 1 }}
        />
      </SafeAreaView>
    );
  }

  if (!bookingData) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.subtitle}>Could not load booking details.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require("../../../assets/pawtner-logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.mainTitle}>Booking confirmed!</Text>
        <Text style={styles.subtitle}>
          Your appointment has been successfully scheduled. We're excited to see
          you and your furry friend!
        </Text>

        <InfoRow
          iconName="hashtag"
          title="Booking Number"
          value={bookingData.bookingNumber}
          valueColor={colors.accent}
        />
        <InfoRow
          iconName="money-bill-wave"
          title="Booking Amount"
          value={`Total: ${bookingData.totalPrice.toFixed(2)}`}
          valueColor={colors.accent}
        />
        <InfoRow iconName="cut" title="Service">
          <Text style={[styles.infoValue, { color: colors.accent }]}>
            {bookingData.serviceName} for {bookingData.pet.name}
          </Text>
          <Text
            style={[
              styles.infoValue,
              { color: colors.accent, fontSize: 14, marginTop: 2 },
            ]}
          >
            {new Date(bookingData.startTime).toLocaleString()}
          </Text>
        </InfoRow>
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
          onPress={() =>
            navigation.replace("BookingDetails", {
              bookingId: bookingData.id,
            })
          }
        >
          <Text style={styles.detailsButtonText}>Booking details</Text>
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
    paddingTop: 50,
  },
  logo: { width: 200, height: 60, marginBottom: 40 },
  mainTitle: {
    fontFamily: "Besley_700Bold",
    fontSize: 32,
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
  textContainer: { flex: 1 },
  infoTitle: {
    fontFamily: "Besley_600SemiBold",
    fontSize: 18,
    color: colors.textSecondary,
  },
  infoValue: { fontFamily: "Nunito_600SemiBold", fontSize: 16, marginTop: 2 },
  footer: {
    flexDirection: "row",
    padding: 20,
    justifyContent: "space-between",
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
    color: "white",
  },
  detailsButton: {
    flex: 1,
    backgroundColor: colors.buttonSecondary,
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

export default BookingSuccessScreen;
