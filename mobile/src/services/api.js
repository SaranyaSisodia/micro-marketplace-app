/**
 * services/api.js - React Native API Client
 *
 * Same concept as the web version but uses AsyncStorage for token persistence
 * (React Native doesn't have localStorage - it uses AsyncStorage or SecureStore)
 *
 * REACT NATIVE NOTE:
 * - No browser APIs available (no localStorage, no fetch polyfill needed - RN has built-in fetch)
 * - Use expo-secure-store for sensitive data like JWT tokens (encrypted on device)
 */

import axios from "axios";
import * as SecureStore from "expo-secure-store";

// ⚠️ IMPORTANT: Change this to your machine's IP when testing on physical device
// "localhost" won't work on mobile - the phone doesn't know your laptop's localhost
// Use: ipconfig (Windows) or ifconfig (Mac/Linux) to find your IP
const BASE_URL = "http://192.168.1.100:5000"; // Change this!
// For Android emulator, use: http://10.0.2.2:5000
// For iOS simulator, localhost usually works: http://localhost:5000

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor: attach stored token
api.interceptors.request.use(async (config) => {
  try {
    const token = await SecureStore.getItemAsync("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    // SecureStore might fail on simulators/emulators sometimes
    console.warn("Could not read token:", error);
  }
  return config;
});

export default api;

// ─────────────────────────────────────────────
// AUTH HELPERS
// ─────────────────────────────────────────────
export const storeToken = async (token) => {
  await SecureStore.setItemAsync("token", token);
};

export const removeToken = async () => {
  await SecureStore.deleteItemAsync("token");
};

export const getToken = async () => {
  return await SecureStore.getItemAsync("token");
};
