import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import BottomTabNavigator from "./BottomTabNavigator";
import CartScreen from "../screens/Cart/CartScreen";
import CheckoutScreen from "../screens/Checkout/CheckoutScreen";
import OrderSuccessScreen from "../screens/OrderSuccess/OrderSuccessScreen";
import MyBookingsScreen from "../screens/Bookings/MyBookingsScreen";
import MyOrdersScreen from "../screens/Orders/MyOrdersScreen";
import OrderDetailsScreen from "../screens/Orders/OrderDetailsScreen";
import EditProfileScreen from "../screens/Profile/EditProfileScreen";
import NotificationsSetting from "../screens/Setting/NotificationsSetting";

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={BottomTabNavigator} />

      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="OrderSuccess" component={OrderSuccessScreen} />
      <Stack.Screen name="MyBookings" component={MyBookingsScreen} />
      <Stack.Screen name="MyOrders" component={MyOrdersScreen} />
      <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
      <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} />
      <Stack.Screen name="NotificationsSetting" component={NotificationsSetting} />
    </Stack.Navigator>
  );
};

export default AppNavigator;