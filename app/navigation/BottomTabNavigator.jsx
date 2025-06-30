import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';

import HomeScreen from '../screens/HomeScreen';
import ShopScreen from '../screens/ShopScreen';
import MenuScreen from '../screens/MenuScreen';
import PawAIScreen from '../screens/PawAIScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
    return (
        <Tab.Navigator
        screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Home') {
                iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Shop') {
                iconName = focused ? 'basket' : 'basket-outline';
            } else if (route.name === 'Menu') {
                iconName = focused ? 'paw' : 'paw-outline'; 
            } else if (route.name === 'PawAI') {
                iconName = focused ? 'chatbubble-ellipses' : 'chatbubble-ellipses-outline';
            } else if (route.name === 'Profile') {
                iconName = focused ? 'person-circle' : 'person-circle-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#6B4F4F',
            tabBarInactiveTintColor: 'gray',
            headerShown: false, 
            tabBarStyle: {
                paddingBottom: 5,
                height: 60,
            }
        })}
    >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Shop" component={ShopScreen} />
        <Tab.Screen name="Menu" component={MenuScreen} />
        <Tab.Screen name="PawAI" component={PawAIScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
    );
};

export default BottomTabNavigator;