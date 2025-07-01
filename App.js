import React, { useEffect, useState, useCallback } from "react";
import { NavigationContainer } from "@react-navigation/native";
import * as ExpoSplashScreen from "expo-splash-screen";
import {
  Besley_400Regular,
  Besley_500Medium,
  Besley_600SemiBold,
  Besley_700Bold,
  Besley_800ExtraBold,
} from "@expo-google-fonts/besley";

import {
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  useFonts,
} from "@expo-google-fonts/nunito";
import AppNavigator from "./app/navigation/AppNavigator";
import SplashScreen from "./app/screens/Splash/SplashScreen";
// import LoginScreen from "./app/screens/Login/LoginScreen";
// import RegisterScreen from "./app/screens/Register/RegisterScreen";
// import VerifyCodeScreen from "./app/screens/Verification/VerifyCodeScreen";

ExpoSplashScreen.preventAutoHideAsync();

export default function App() {
  const [isShowSplash, setIsShowSplash] = useState(true);

  const [fontsLoaded] = useFonts({
    Besley_400Regular,
    Besley_500Medium,
    Besley_600SemiBold,
    Besley_700Bold,
    Besley_800ExtraBold,
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  useEffect(() => {
    const hideNativeSplash = async () => {
      if (fontsLoaded) {
        await ExpoSplashScreen.hideAsync();
      }
    };

    hideNativeSplash();

    const timer = setTimeout(() => {
      setIsShowSplash(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded && !isShowSplash) {
      setIsShowSplash(false);
    }
  }, [fontsLoaded, isShowSplash]);

  return (
    <>
      {isShowSplash && fontsLoaded ? (
        <SplashScreen />
      ) : (
        <NavigationContainer onReady={onLayoutRootView}>
          <AppNavigator />
        </NavigationContainer>
      )}
    </>
  );
}
