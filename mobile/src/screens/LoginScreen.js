/**
 * screens/LoginScreen.js
 *
 * REACT NATIVE vs React DOM KEY DIFFERENCES:
 * - No <div>, use <View>
 * - No <p>, use <Text>
 * - No <input>, use <TextInput>
 * - No <button>, use <TouchableOpacity> or <Pressable>
 * - No CSS classes, use StyleSheet.create() (inline styles)
 * - Flexbox is the layout system (default direction is column in RN, row in web)
 */

import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
  KeyboardAvoidingView, Platform, ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await login(email.trim().toLowerCase(), password);
      // Navigation happens automatically via the navigator watching isAuthenticated
    } catch (err) {
      const message = err.response?.data?.message || "Login failed. Check your credentials.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (type) => {
    if (type === "user") {
      setEmail("user@marketplace.com");
      setPassword("user1234");
    } else {
      setEmail("admin@marketplace.com");
      setPassword("admin123");
    }
    setError("");
  };

  return (
    // LinearGradient: gradient background (expo-linear-gradient)
    <LinearGradient colors={["#1A1F36", "#2D3352"]} style={styles.gradient}>
      {/* KeyboardAvoidingView: Prevents keyboard from covering inputs */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Logo */}
          <View style={styles.header}>
            <Text style={styles.logo}>
              Market<Text style={styles.logoAccent}>Place</Text>
            </Text>
            <Text style={styles.subtitle}>Sign in to your account</Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {/* Error */}
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
              </View>
            ) : null}

            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={(text) => { setEmail(text); setError(""); }}
                placeholder="you@example.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={(text) => { setPassword(text); setError(""); }}
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                secureTextEntry // Hides password
              />
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.btn, loading && styles.btnDisabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.btnText}>Sign In</Text>
              )}
            </TouchableOpacity>

            {/* Demo buttons */}
            <View style={styles.demoRow}>
              <TouchableOpacity style={styles.demoBtn} onPress={() => fillDemo("user")}>
                <Text style={styles.demoBtnText}>Demo User</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.demoBtn} onPress={() => fillDemo("admin")}>
                <Text style={styles.demoBtnText}>Demo Admin</Text>
              </TouchableOpacity>
            </View>

            {/* Register Link */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text style={styles.link}>Create one</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

// StyleSheet.create() - React Native's way of writing styles
// Similar to CSS but uses camelCase and no units (just numbers = dp/points)
const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  header: { alignItems: "center", marginBottom: 32 },
  logo: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  logoAccent: { color: "#E8903A" },
  subtitle: { fontSize: 16, color: "#9CA3AF" },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
  },

  errorBox: {
    backgroundColor: "#FEF2F2",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  errorText: { color: "#991B1B", fontSize: 14 },

  inputGroup: { marginBottom: 16 },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: "#F8F5F0",
    borderWidth: 2,
    borderColor: "#E5E0D8",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#1A1F36",
  },

  btn: {
    backgroundColor: "#1A1F36",
    borderRadius: 50,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },

  demoRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  demoBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#E5E0D8",
    borderRadius: 50,
    padding: 10,
    alignItems: "center",
  },
  demoBtnText: { fontSize: 13, fontWeight: "600", color: "#1A1F36" },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E0D8",
  },
  footerText: { color: "#6B7280", fontSize: 14 },
  link: { color: "#1A1F36", fontWeight: "700", fontSize: 14 },
});
