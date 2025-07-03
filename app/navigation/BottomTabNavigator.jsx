import React, { useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import { TouchableOpacity, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/Home/HomeScreen";
import ShopScreen from "../screens/Shop/ShopScreen";
import MenuScreen from "../screens/Menu/MenuScreen";
import PawAiScreen from "../screens/PawAI/PawAiScreen";
import ProfileScreen from "../screens/Profile/ProfileScreen";
import PawscriptionModal from "../screens/Menu/PawscriptionModal";
import ProductScreen from "../screens/Product/ProductScreen";
import ProductDetailScreen from "../screens/Product/ProductDetailScreen";

import HomeIcon from "../components/icons/HomeIcon";
import ShopIcon from "../components/icons/ShopIcon";
import MenuIcon from "../components/icons/MenuIcon";
import PawAiIcon from "../components/icons/PawAiIcon";
import ProfileIcon from "../components/icons/ProfileIcon";

const Tab = createBottomTabNavigator();
const DummyMenuComponent = () => null;
const Stack = createNativeStackNavigator();

const ShopStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ShopScreen" component={ShopScreen} />
      <Stack.Screen name="ProductDetailScreen" component={ProductDetailScreen} />
    </Stack.Navigator>
  );
}

const BottomTabNavigator = () => {
  const [isMenuVisible, setMenuVisible] = useState(false);
  const [isPawscriptionVisible, setPawscriptionVisible] = useState(false);

  const navigation = useNavigation();
  const handleOpenMenu = () => setMenuVisible(true);
  const handleCloseMenu = () => setMenuVisible(false);

  const handlePawscriptionPress = () => {
    handleCloseMenu();
    console.log("Action: Opening Pawscription Modal");
    setTimeout(() => setPawscriptionVisible(true), 300);
  };

  const handleOrdersPress = () => {
    handleCloseMenu();
    console.log("Action: Navigating to My Orders");
    // navigation.navigate("MyOrders");
  };

  const handleBookingsPress = () => {
    handleCloseMenu();
    console.log("Action: Navigating to My Bookings");
    // navigation.navigate("MyBookings");
  };

  return (
    <View style={{ flex: 1, position: "relative" }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            if (route.name === "Home") {
              return <HomeIcon color={color} size={size} />;
            } else if (route.name === "Shop") {
              return <ShopIcon color={color} size={size} />;
            } else if (route.name === "Menu") {
              return <MenuIcon color={color} size={size} />;
            } else if (route.name === "PawAi") {
              return <PawAiIcon color={color} size={size} />;
            } else if (route.name === "Profile") {
              return <ProfileIcon color={color} size={size} />;
            }
            return null;
          },
          tabBarActiveTintColor: "#E98074",
          tabBarInactiveTintColor: "#6F4E37",
          headerShown: false,
          tabBarStyle: {
            paddingBottom: 0,
            height: 75,
          },
          tabBarLabelStyle: {
            fontFamily: "Nunito_700Bold",
            fontSize: 14,
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Shop" component={ShopStack} />
        {/* <Tab.Screen name="Menu" component={MenuScreen} /> */}
        <Tab.Screen
          name="Menu"
          component={DummyMenuComponent}
          options={{
            tabBarButton: (props) => (
              <TouchableOpacity {...props} onPress={handleOpenMenu} />
            ),
          }}
        />
        <Tab.Screen name="PawAi" component={PawAiScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
      <MenuScreen
        isVisible={isMenuVisible}
        onClose={handleCloseMenu}
        onPressMyOrders={handleOrdersPress}
        onPressMyBookings={handleBookingsPress}
        onPressPawscription={handlePawscriptionPress}
      />
      {/* <PawscriptionModal
        isVisible={isPawscriptionVisible}
        onClose={() => setPawscriptionVisible(false)}
      /> */}
    </View>
  );
};

export default BottomTabNavigator;
