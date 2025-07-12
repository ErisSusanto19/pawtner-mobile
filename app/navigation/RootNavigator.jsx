import React, { useEffect, useRef, useCallback } from "react";
import { View, ActivityIndicator, StyleSheet, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import { useAuth } from "../context/AuthContext";
import { useUserLocation } from "../context/LocationContext";
import AppNavigator from "./AppNavigator";
import AuthNavigator from "./AuthNavigator";
import SplashScreen from "../screens/Splash/SplashScreen";
import LocationPermissionScreen from "../screens/Permissions/LocationPermissionScreen";
import { colors } from "../constants/colors";

const RootNavigator = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const {
    permissionStatus,
    isLoading: isLocationLoading,
    checkAndRequestPermission,
  } = useUserLocation();

  const navigation = useNavigation();
  const responseListener = useRef();

  useEffect(() => {
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data;
        console.log(
          "[RootNavigator] Notification tapped, handling navigation:",
          data
        );

        if (!data || !data.type || !data.id) {
          console.warn(
            "[RootNavigator] Tapped notification without valid data for deep linking."
          );
          return;
        }

        if (data.type === "ORDER_UPDATE" || data.type === "NEW_ORDER") {
          navigation.navigate("MyOrders");
          setTimeout(
            () =>
              navigation.navigate("OrderDetails", {
                orderData: { id: data.id },
              }),
            100
          );
        } else if (data.type === "BOOKING_UPDATE") {
          navigation.navigate("MyBookings");
          setTimeout(
            () =>
              navigation.navigate("BookingDetails", {
                bookingData: { id: data.id },
              }),
            100
          );
        }
      });

    return () => {
      if (responseListener.current) responseListener.current.remove();
    };
  }, [navigation]);

  if (isAuthLoading) {
    return <SplashScreen />;
  }

  if (!user) {
    return <AuthNavigator />;
  }

  if (user) {
    if (permissionStatus === "denied") {
      return <LocationPermissionScreen onRetry={checkAndRequestPermission} />;
    } else {
      // If user is logged in and permission is not denied, always show AppNavigator.
      // Location loading state should be handled within AppNavigator or specific screens.
      return <AppNavigator />;
    }
  }

  // Fallback for any unhandled state, though ideally covered by above conditions
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.appBackground,
  },
  loadingText: {
    marginTop: 10,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textSecondary,
  },
});

export default RootNavigator;
