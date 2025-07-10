import React, { useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { TouchableOpacity, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/Home/HomeScreen";
import ShopScreen from "../screens/Shop/ShopScreen";
import MenuScreen from "../screens/Menu/MenuScreen";
import PawAiScreen from "../screens/PawAI/PawAiScreen";
import ProfileScreen from "../screens/Profile/ProfileScreen";
import ProductDetailScreen from "../screens/Product/ProductDetailScreen";
import ServiceDetailScreen from "../screens/Service/ServiceDetailScreen";

import HomeIcon from "../components/icons/HomeIcon";
import ShopIcon from "../components/icons/ShopIcon";
import PawIcon from "../components/icons/PawIcon";
import PawAiIcon from "../components/icons/PawAiIcon";
import ProfileIcon from "../components/icons/ProfileIcon";

import { colors } from "../constants/colors";

const Tab = createBottomTabNavigator();
const DummyMenuComponent = () => null;
const Stack = createNativeStackNavigator();

const HomeStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
      <Stack.Screen
        name="ProductDetailScreen"
        component={ProductDetailScreen}
      />
      <Stack.Screen
        name="ServiceDetailScreen"
        component={ServiceDetailScreen}
      />
    </Stack.Navigator>
  );
};

const ShopStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ShopScreen" component={ShopScreen} />
      <Stack.Screen
        name="ProductDetailScreen"
        component={ProductDetailScreen}
      />
      <Stack.Screen
        name="ServiceDetailScreen"
        component={ServiceDetailScreen}
      />
    </Stack.Navigator>
  );
};

const BottomTabNavigator = () => {
  const [isMenuVisible, setMenuVisible] = useState(false);
  const navigation = useNavigation();

  const handleOpenMenu = () => setMenuVisible(true);
  const handleCloseMenu = () => setMenuVisible(false);

  const handleOrdersPress = () => {
    handleCloseMenu();
    navigation.navigate("MyOrders");
  };

  const handleBookingsPress = () => {
    handleCloseMenu();
    navigation.navigate("MyBookings");
  };

  return (
    <View style={{ flex: 1, position: "relative" }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          unmountOnBlur: false,

          tabBarIcon: ({ focused, color, size }) => {
            if (route.name === "Home")
              return <HomeIcon color={color} size={size} />;
            if (route.name === "Shop")
              return <ShopIcon color={color} size={size} />;
            if (route.name === "Menu")
              return <PawIcon color={color} size={size} />;
            if (route.name === "PawAI")
              return <PawAiIcon color={color} size={size} />;
            if (route.name === "Profile")
              return <ProfileIcon color={color} size={size} />;
            return null;
          },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.iconBrown,
          headerShown: false,
          tabBarStyle: {
            height: 75,
            paddingBottom: 5,
            borderTopWidth: 0,
          },
          tabBarLabelStyle: {
            fontFamily: "Nunito_700Bold",
            fontSize: 14,
            paddingTop: 0,
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeStack} />
        <Tab.Screen name="Shop" component={ShopStack} />
        <Tab.Screen
          name="Menu"
          component={DummyMenuComponent}
          options={{
            tabBarButton: (props) => (
              <TouchableOpacity {...props} onPress={handleOpenMenu} />
            ),
          }}
        />
        <Tab.Screen name="PawAI" component={PawAiScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
      <MenuScreen
        isVisible={isMenuVisible}
        onClose={handleCloseMenu}
        onPressMyOrders={handleOrdersPress}
        onPressMyBookings={handleBookingsPress}
      />
    </View>
  );
};

export default BottomTabNavigator;
