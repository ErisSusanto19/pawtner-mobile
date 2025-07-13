import React, { useEffect, useRef, useCallback } from "react";
import { View, ActivityIndicator, StyleSheet, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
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
      return <AppNavigator />;
    }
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
  loadingText: {
    marginTop: 10,
    fontFamily: "Nunito_600SemiBold",
    color: colors.textSecondary,
  },
});

export default RootNavigator;
