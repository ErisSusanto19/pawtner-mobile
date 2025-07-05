import React, { useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { TouchableOpacity, View, Alert } from "react-native";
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
import MenuIcon from "../components/icons/MenuIcon";
import PawAiIcon from "../components/icons/PawAiIcon";
import ProfileIcon from "../components/icons/ProfileIcon";

import { usePets } from "../context/PetContext";
import PawscriptionModal from "../screens/Menu/PawscriptionModal";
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
  const [isPawscriptionVisible, setPawscriptionVisible] = useState(false);
  const [pawscriptionData, setPawscriptionData] = useState(null);

  const { pets, getPrescriptionForPet } = usePets();
  const navigation = useNavigation();

  const handleOpenMenu = () => setMenuVisible(true);
  const handleCloseMenu = () => setMenuVisible(false);

  const handlePawscriptionPress = () => {
    const targetPet =
      pets.find((p) => p.name.toLowerCase() === "buddy") || pets[0];

    if (targetPet) {
      const data = getPrescriptionForPet(targetPet.id);
      if (data) {
        setPawscriptionData(data);
        handleCloseMenu();
        setTimeout(() => {
          setPawscriptionVisible(true);
        }, 300);
      } else {
        Alert.alert(
          "No Prescription",
          `No prescription found for ${targetPet.name}.`
        );
      }
    } else {
      Alert.alert("No Pets", "No pets found to check for a prescription.");
    }
  };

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
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.iconBrown,
          headerShown: false,
          tabBarStyle: {
            paddingBottom: 0,
            height: 75,
            // borderTopWidth: 1,
            // borderTopColor: colors.iconBrown
          },
          tabBarLabelStyle: {
            fontFamily: "Nunito_700Bold",
            fontSize: 14,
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
      <PawscriptionModal
        isVisible={isPawscriptionVisible}
        onClose={() => setPawscriptionVisible(false)}
        prescriptionData={pawscriptionData}
      />
    </View>
  );
};

export default BottomTabNavigator;
