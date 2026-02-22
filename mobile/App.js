/**
 * App.js - Mobile App Entry Point
 * Wraps everything with AuthProvider and SafeAreaProvider
 *
 * SafeAreaProvider: Handles notch, status bar, home indicator areas on iOS
 */

import React from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import RootNavigator from "./src/navigation";

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator />
        <StatusBar style="light" />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
