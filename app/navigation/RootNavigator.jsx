import React from "react";
import { View, ActivityIndicator, StyleSheet, Text } from "react-native";
import { useAuth } from "../context/AuthContext";
import { useUserLocation } from "../context/LocationContext"; // Import the hook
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

  if (isAuthLoading) {
    return <SplashScreen />;
  }

  if (!user) {
    return <AuthNavigator />;
  }

  // --- Logged-in User Flow ---
  if (isLocationLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Checking permissions...</Text>
      </View>
    );
  }

  if (permissionStatus === "denied") {
    return <LocationPermissionScreen onRetry={checkAndRequestPermission} />;
  }

  if (permissionStatus === "granted") {
    return <AppNavigator />;
  }

  // Fallback view in case status is something unexpected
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
