import React, { useEffect, useState } from "react";
import AppNavigator from "./app/navigation/AppNavigator";

import SplashScreen from "./app/screens/SplashScreen";
import LoginScreen from "./app/screens/LoginScreen";

export default function App() {
  const [isShowSplash, setIsShowSplash] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setIsShowSplash(false);
    }, 3000)
  })



  return (
    <>
    {isShowSplash ? <SplashScreen /> : <LoginScreen />}
    </>
  )
}