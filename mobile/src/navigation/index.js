/**
 * navigation/index.js - React Navigation Setup
 *
 * REACT NAVIGATION CONCEPTS:
 * - Stack Navigator: screens slide in from the right (like iOS native behavior)
 * - Tab Navigator: bottom tab bar to switch between main sections
 * - Nesting: TabNavigator inside StackNavigator (common pattern)
 *
 * Our structure:
 * RootNavigator
 * ├── AuthStack (when NOT logged in)
 * │   ├── LoginScreen
 * │   └── RegisterScreen
 * └── AppTabs (when logged in)
 *     ├── ProductsStack
 *     │   ├── ProductsList
 *     │   └── ProductDetail
 *     └── FavoritesTab
 */

import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";

// Import screens
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import ProductsScreen from "../screens/ProductsScreen";
import ProductDetailScreen from "../screens/ProductDetailScreen";
import FavoritesScreen from "../screens/FavoritesScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Products stack (products list → product detail)
function ProductsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#1A1F36" },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Stack.Screen name="ProductsList" component={ProductsScreen} options={{ title: "MarketPlace" }} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: "Product Detail" }} />
    </Stack.Navigator>
  );
}

// Main app tabs (shown when logged in)
function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Products: focused ? "bag" : "bag-outline",
            Favorites: focused ? "heart" : "heart-outline",
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#E8903A",
        tabBarInactiveTintColor: "#9CA3AF",
        tabBarStyle: {
          backgroundColor: "#1A1F36",
          borderTopColor: "#2D3352",
          paddingBottom: 4,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Products" component={ProductsStack} />
      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          headerShown: true,
          title: "My Favorites",
          headerStyle: { backgroundColor: "#1A1F36" },
          headerTintColor: "#FFFFFF",
        }}
      />
    </Tab.Navigator>
  );
}

// Auth stack (shown when NOT logged in)
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// Root navigator: switches between auth and app based on login state
export default function RootNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
