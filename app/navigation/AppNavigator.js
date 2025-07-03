import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import BottomTabNavigator from "./BottomTabNavigator";
import LoginScreen from "../screens/Login/LoginScreen";
import RegisterScreen from "../screens/Register/RegisterScreen";
import ProfileScreen from "../screens/Profile/ProfileScreen";
import EditProfileScreen from "../screens/Profile/EditProfileScreen";
import NotificationsSetting from "../screens/Setting/NotificationsSetting";
import ShopScreen from "../screens/Shop/ShopScreen";
import ProductDetailScreen from "../screens/Product/ProductDetailScreen";
import MyOrdersScreen from "../screens/Orders/MyOrdersScreen";
import MyBookingsScreen from "../screens/Bookings/MyBookingsScreen";
import CartScreen from "../screens/Cart/CartScreen";

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={BottomTabNavigator} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
      <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} />
      <Stack.Screen
        name="NotificationsSetting"
        component={NotificationsSetting}
      />
      <Stack.Screen name="ShopScreen" component={ShopScreen} />
      <Stack.Screen name="ProductDetailScreen" component={ProductDetailScreen} />
      <Stack.Screen name="MyOrders" component={MyOrdersScreen} />
      <Stack.Screen name="MyBookings" component={MyBookingsScreen} />
    </Stack.Navigator>
  );
};

export default AppNavigator;
