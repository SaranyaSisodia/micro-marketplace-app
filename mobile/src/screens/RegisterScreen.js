import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, ScrollView,
  KeyboardAvoidingView, Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../context/AuthContext";

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [formData, setFormData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const update = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!formData.name.trim() || formData.name.length < 2) e.name = "Name must be at least 2 characters";
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) e.email = "Valid email required";
    if (!formData.password || formData.password.length < 6) e.password = "Min 6 characters";
    else if (!/\d/.test(formData.password)) e.password = "Must contain a number";
    if (formData.password !== formData.confirmPassword) e.confirmPassword = "Passwords don't match";
    return e;
  };

  const handleRegister = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setLoading(true);
    setServerError("");
    try {
      await register(formData.name, formData.email, formData.password);
    } catch (err) {
      setServerError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, field, ...props }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, errors[field] && styles.inputError]}
        value={formData[field]}
        onChangeText={(v) => update(field, v)}
        placeholderTextColor="#9CA3AF"
        {...props}
      />
      {errors[field] ? <Text style={styles.fieldError}>⚠️ {errors[field]}</Text> : null}
    </View>
  );

  return (
    <LinearGradient colors={["#1A1F36", "#2D3352"]} style={styles.gradient}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.logo}>Market<Text style={{ color: "#E8903A" }}>Place</Text></Text>
            <Text style={styles.subtitle}>Create your account</Text>
          </View>

          <View style={styles.card}>
            {serverError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>⚠️ {serverError}</Text>
              </View>
            ) : null}

            <Field label="Full Name" field="name" placeholder="John Doe" autoCapitalize="words" />
            <Field label="Email Address" field="email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
            <Field label="Password" field="password" placeholder="Min 6 chars, 1 number" secureTextEntry />
            <Field label="Confirm Password" field="confirmPassword" placeholder="Re-enter password" secureTextEntry />

            <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleRegister} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>Create Account</Text>}
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Text style={styles.link}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: "center", padding: 24 },
  header: { alignItems: "center", marginBottom: 32 },
  logo: { fontSize: 32, fontWeight: "700", color: "#FFF", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#9CA3AF" },
  card: { backgroundColor: "#FFF", borderRadius: 20, padding: 24 },
  errorBox: { backgroundColor: "#FEF2F2", borderRadius: 8, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: "#FECACA" },
  errorText: { color: "#991B1B", fontSize: 14 },
  inputGroup: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: "600", color: "#6B7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  input: { backgroundColor: "#F8F5F0", borderWidth: 2, borderColor: "#E5E0D8", borderRadius: 12, padding: 14, fontSize: 16, color: "#1A1F36" },
  inputError: { borderColor: "#E85B4A" },
  fieldError: { fontSize: 12, color: "#E85B4A", marginTop: 4 },
  btn: { backgroundColor: "#1A1F36", borderRadius: 50, padding: 16, alignItems: "center", marginTop: 8 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: "#E5E0D8" },
  footerText: { color: "#6B7280", fontSize: 14 },
  link: { color: "#1A1F36", fontWeight: "700", fontSize: 14 },
});
