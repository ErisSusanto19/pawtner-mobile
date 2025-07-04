import React, { useState, useEffect, useCallback } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import * as Location from "expo-location";
import { useAuth } from "../context/AuthContext";
import AppNavigator from "./AppNavigator";
import AuthNavigator from "./AuthNavigator";
import SplashScreen from "../screens/Splash/SplashScreen";
import LocationPermissionScreen from "../screens/Permissions/LocationPermissionScreen";
import { colors } from "../constants/colors";

const RootNavigator = () => {
  const { user, isLoading, logout } = useAuth();
  const [permissionStatus, setPermissionStatus] = useState(null); // 'granted', 'denied', or null

  const checkPermission = useCallback(async () => {
    let { status } = await Location.getForegroundPermissionsAsync();

    if (status !== "granted") {
      // If not granted, request it
      let { status: newStatus } =
        await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(newStatus);
    } else {
      setPermissionStatus(status);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && user) {
      checkPermission();
    }
  }, [user, isLoading, checkPermission]);

  if (isLoading) {
    return <SplashScreen />;
  }

  if (!user) {
    return <AuthNavigator />;
  }

  // --- Logged in user flow ---

  if (permissionStatus === "denied") {
    return <LocationPermissionScreen onRetry={checkPermission} />;
  }

  if (permissionStatus === "granted") {
    return <AppNavigator />;
  }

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
});

export default RootNavigator;
