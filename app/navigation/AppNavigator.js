import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import BottomTabNavigator from "./BottomTabNavigator";
import NotificationScreen from "../screens/Notification/NotificationScreen";
import CartScreen from "../screens/Cart/CartScreen";
import CheckoutScreen from "../screens/Checkout/CheckoutScreen";
import OrderSuccessScreen from "../screens/OrderSuccess/OrderSuccessScreen";
import MyBookingsScreen from "../screens/Bookings/MyBookingsScreen";
import MyOrdersScreen from "../screens/Orders/MyOrdersScreen";
import OrderDetailsScreen from "../screens/Orders/OrderDetailsScreen";
import EditProfileScreen from "../screens/Profile/EditProfileScreen";
import ChangePasswordScreen from "../screens/Profile/ChangePasswordScreen";
import AccountSettingScreen from "../screens/Setting/AccountSettingScreen";
import NotificationSettingsScreen from "../screens/Setting/NotificationSettingsScreen";
import ShopScreen from "../screens/Shop/ShopScreen";
import ProductDetailScreen from "../screens/Product/ProductDetailScreen";
import ServiceDetailScreen from "../screens/Service/ServiceDetailScreen";
import ProfileScreen from "../screens/Profile/ProfileScreen";
import BookServiceScreen from "../screens/Bookings/BookServiceScreen";
import BookingSuccessScreen from "../screens/BookingSuccess/BookingSuccessScreen";
import BookingDetailsScreen from "../screens/Bookings/BookingDetailsScreen";
import MyPetsScreen from "../screens/Profile/MyPetsScreen";
import AddPetScreen from "../screens/Profile/AddPetScreen";
import BusinessScreen from "../screens/BusinessScreen/BusinessScreen";

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={BottomTabNavigator} />
      <Stack.Screen name="NotificationScreen" component={NotificationScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="EditProfileScreen" component={EditProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="AccountSetting" component={AccountSettingScreen} />
      <Stack.Screen
        name="NotificationSettings"
        component={NotificationSettingsScreen}
      />
      <Stack.Screen
        name="ProductDetailScreen"
        component={ProductDetailScreen}
      />
      <Stack.Screen
        name="ServiceDetailScreen"
        component={ServiceDetailScreen}
      />
      <Stack.Screen
        name="Business"
        component={BusinessScreen}
      />
      <Stack.Screen name="MyOrders" component={MyOrdersScreen} />
      <Stack.Screen name="MyBookings" component={MyBookingsScreen} />
      <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen
        name="OrderSuccess"
        component={OrderSuccessScreen}
        initialParams={{ orderData: {} }}
      />
      <Stack.Screen name="BookService" component={BookServiceScreen} />
      <Stack.Screen name="BookingDetails" component={BookingDetailsScreen} />
      <Stack.Screen
        name="BookingSuccess"
        component={BookingSuccessScreen}
        initialParams={{ bookingData: {} }}
      />
      <Stack.Screen name="MyPets" component={MyPetsScreen} />
      <Stack.Screen
        name="AddPet"
        component={AddPetScreen}
        options={{ presentation: "modal" }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
