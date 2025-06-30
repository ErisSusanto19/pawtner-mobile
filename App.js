import React, { useEffect, useState } from "react";
import { NavigationContainer } from '@react-navigation/native';

import AppNavigator from "./app/navigation/AppNavigator";
import SplashScreen from "./app/screens/SplashScreen";
import LoginScreen from "./app/screens/LoginScreen";
import RegisterScreen from "./app/screens/RegisterScreen";
import VerifyCodeScreen from "./app/screens/VerifyCodeScreen";

export default function App() {
  const [isShowSplash, setIsShowSplash] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setIsShowSplash(false);
    }, 3000)
  }, [])



  return (
    <>
      {isShowSplash ? (
        <SplashScreen />
      ) : (
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      )}
    </>
  )
}