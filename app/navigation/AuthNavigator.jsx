import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "../screens/Login/LoginScreen";
import RegisterScreen from "../screens/Register/RegisterScreen";
import VerifyCodeScreen from "../screens/Verification/VerifyCodeScreen";
import SplashScreen from "../screens/Splash/SplashScreen";

const Stack = createNativeStackNavigator();

const AuthNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen
        name="VerifyCode"
        getComponent={() =>
          require("../screens/Verification/VerifyCodeScreen").default
        }
      />
    </Stack.Navigator>
  );
};

export default AuthNavigator;
