import React, { useCallback, useEffect } from "react";
import { View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import * as ExpoSplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { Ionicons } from "@expo/vector-icons";

import { OrderProvider } from "./app/context/OrderContext";
import { AuthProvider } from "./app/context/AuthContext";
import { LocationProvider } from "./app/context/LocationContext";
import { CartProvider } from "./app/context/CartContext";
import { BookingProvider } from "./app/context/BookingContext";
import { PetProvider } from "./app/context/PetContext";
import { NotificationProvider } from "./app/context/NotificationContext";
import { BusinessProvider } from "./app/context/BusinessContext"; 
import RootNavigator from "./app/navigation/RootNavigator";

ExpoSplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Besley_400Regular: require("./assets/fonts/Besley-Regular.ttf"),
    Besley_500Medium: require("./assets/fonts/Besley-Medium.ttf"),
    Besley_600SemiBold: require("./assets/fonts/Besley-SemiBold.ttf"),
    Besley_700Bold: require("./assets/fonts/Besley-Bold.ttf"),
    Besley_800ExtraBold: require("./assets/fonts/Besley-ExtraBold.ttf"),
    Nunito_400Regular: require("./assets/fonts/Nunito-Regular.ttf"),
    Nunito_500Medium: require("./assets/fonts/Nunito-Medium.ttf"),
    Nunito_600SemiBold: require("./assets/fonts/Nunito-SemiBold.ttf"),
    Nunito_700Bold: require("./assets/fonts/Nunito-Bold.ttf"),
    ...Ionicons.font,
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded || fontError) {
      await ExpoSplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  const linking = {
    prefixes: ["pawtner://"],
    config: {
      screens: {
        OrderSuccess: {
          path: "payment/success/:order_id",
          parse: {
            order_id: (order_id) => order_id,
          },
        },
      },
    },
  };

  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <NavigationContainer linking={linking}>
        <AuthProvider>
          <BusinessProvider>
            <LocationProvider>
              <BookingProvider>
                <PetProvider>
                  <OrderProvider>
                    <CartProvider>
                      <NotificationProvider>
                        <RootNavigator />
                      </NotificationProvider>
                    </CartProvider>
                  </OrderProvider>
                </PetProvider>
              </BookingProvider>
            </LocationProvider>
          </BusinessProvider>
        </AuthProvider>
      </NavigationContainer>
    </View>
  );
}
