import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import HomeScreen from "../screens/HomeScreen";
import ShopScreen from "../screens/ShopScreen";
import MenuScreen from "../screens/MenuScreen";
import PawAiScreen from "../screens/PawAiScreen";
import ProfileScreen from "../screens/ProfileScreen";

import HomeIcon from "../components/icons/HomeIcon";
import ShopIcon from "../components/icons/ShopIcon";
import MenuIcon from "../components/icons/MenuIcon";
import PawAiIcon from "../components/icons/PawAiIcon";
import ProfileIcon from "../components/icons/ProfileIcon";
import { Nunito_700Bold } from "@expo-google-fonts/nunito";

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
  return (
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
        },
        tabBarActiveTintColor: "#E98074",
        tabBarInactiveTintColor: "#6F4E37",
        headerShown: false,
        tabBarStyle: {
          paddingBottom: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontFamily: "Nunito_700Bold",
          fontSize: 14,
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Shop" component={ShopScreen} />
      <Tab.Screen name="Menu" component={MenuScreen} />
      <Tab.Screen name="PawAi" component={PawAiScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
