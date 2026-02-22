import React, { useState } from "react";
import {
  View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function ProductDetailScreen({ route, navigation }) {
  const { product: initial } = route.params;
  const { user, updateFavorites } = useAuth();
  const [loading, setLoading] = useState(false);

  const isFavorited = () => {
    return user?.favorites?.some((f) => {
      const id = typeof f === "string" ? f : f?._id;
      return id === initial._id;
    });
  };

  const toggleFavorite = async () => {
    setLoading(true);
    try {
      const fav = isFavorited();
      if (fav) {
        await api.delete(`/favorites/${initial._id}`);
        const updated = (user?.favorites || []).filter((f) => {
          const id = typeof f === "string" ? f : f?._id;
          return id !== initial._id;
        });
        updateFavorites(updated);
      } else {
        await api.post(`/favorites/${initial._id}`);
        updateFavorites([...(user?.favorites || []), initial._id]);
      }
    } catch (err) {
      Alert.alert("Error", "Could not update favorite. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fav = isFavorited();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Product Image */}
      <View>
        <Image source={{ uri: initial.image }} style={styles.image} />
        {/* Gradient overlay at bottom of image */}
        <LinearGradient
          colors={["transparent", "rgba(26,31,54,0.6)"]}
          style={styles.imageGradient}
        />
        {/* Back button overlay */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Category + Title */}
        <Text style={styles.category}>{initial.category}</Text>
        <Text style={styles.title}>{initial.title}</Text>

        {/* Price + Rating Row */}
        <View style={styles.priceRow}>
          <Text style={styles.price}>${initial.price.toFixed(2)}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color="#F59E0B" />
            <Text style={styles.ratingText}>{(initial.rating || 0).toFixed(1)}</Text>
          </View>
        </View>

        {/* Meta Info */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Stock</Text>
            <Text style={[styles.metaValue, { color: initial.stock > 0 ? "#3DAF7C" : "#E85B4A" }]}>
              {initial.stock > 0 ? `${initial.stock} left` : "Out of stock"}
            </Text>
          </View>
          <View style={styles.metaSep} />
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Category</Text>
            <Text style={styles.metaValue}>{initial.category}</Text>
          </View>
        </View>

        {/* Description */}
        <Text style={styles.descLabel}>Description</Text>
        <Text style={styles.description}>{initial.description}</Text>

        {/* Action Buttons */}
        <TouchableOpacity
          style={[styles.favBtn, fav && styles.favBtnActive]}
          onPress={toggleFavorite}
          disabled={loading}
        >
          <Ionicons name={fav ? "heart" : "heart-outline"} size={20} color={fav ? "#FFF" : "#1A1F36"} />
          <Text style={[styles.favBtnText, fav && { color: "#FFF" }]}>
            {loading ? "..." : fav ? "Saved to Favorites" : "Save to Favorites"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cartBtn}>
          <Ionicons name="bag-outline" size={20} color="#FFF" />
          <Text style={styles.cartBtnText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F5F0" },
  image: { width: "100%", aspectRatio: 1, resizeMode: "cover" },
  imageGradient: { position: "absolute", bottom: 0, left: 0, right: 0, height: 80 },
  backBtn: {
    position: "absolute", top: 48, left: 16,
    backgroundColor: "rgba(26,31,54,0.6)",
    borderRadius: 50, padding: 8,
  },

  content: { padding: 20 },
  category: { fontSize: 12, fontWeight: "700", color: "#E8903A", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 },
  title: { fontSize: 22, fontWeight: "700", color: "#1A1F36", lineHeight: 30, marginBottom: 12 },

  priceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  price: { fontSize: 26, fontWeight: "700", color: "#E8903A" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#FFF", padding: "6px 12px", borderRadius: 50, paddingHorizontal: 12, paddingVertical: 6 },
  ratingText: { fontSize: 14, fontWeight: "700", color: "#1A1F36" },

  metaRow: { flexDirection: "row", backgroundColor: "#FFF", borderRadius: 12, padding: 16, marginBottom: 20, alignItems: "center" },
  metaItem: { flex: 1, alignItems: "center" },
  metaSep: { width: 1, height: 30, backgroundColor: "#E5E0D8" },
  metaLabel: { fontSize: 11, fontWeight: "600", color: "#9CA3AF", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 },
  metaValue: { fontSize: 14, fontWeight: "700", color: "#1A1F36" },

  descLabel: { fontSize: 13, fontWeight: "700", color: "#1A1F36", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
  description: { fontSize: 15, color: "#6B7280", lineHeight: 24, marginBottom: 24 },

  favBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    borderWidth: 2, borderColor: "#1A1F36", borderRadius: 50, padding: 14, marginBottom: 12,
  },
  favBtnActive: { backgroundColor: "#E85B4A", borderColor: "#E85B4A" },
  favBtnText: { fontSize: 15, fontWeight: "700", color: "#1A1F36" },

  cartBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8,
    backgroundColor: "#1A1F36", borderRadius: 50, padding: 16, marginBottom: 32,
  },
  cartBtnText: { fontSize: 15, fontWeight: "700", color: "#FFF" },
});
