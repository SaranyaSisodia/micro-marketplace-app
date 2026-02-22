import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function FavoritesScreen({ navigation }) {
  const { updateFavorites } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFavorites = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    try {
      const res = await api.get("/favorites");
      setFavorites(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchFavorites(); }, [fetchFavorites]);

  const removeFavorite = async (productId) => {
    try {
      await api.delete(`/favorites/${productId}`);
      setFavorites((prev) => prev.filter((p) => p._id !== productId));
      updateFavorites((prev) => (prev || []).filter((f) => {
        const id = typeof f === "string" ? f : f?._id;
        return id !== productId;
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate("Products", { screen: "ProductDetail", params: { product: item } })}
      activeOpacity={0.9}
    >
      <Image source={{ uri: item.image }} style={styles.cardImage} />
      <View style={styles.cardInfo}>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
      </View>
      <TouchableOpacity style={styles.removeBtn} onPress={() => removeFavorite(item._id)}>
        <Ionicons name="heart-dislike-outline" size={20} color="#E85B4A" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#E8903A" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <FlatList
        data={favorites}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchFavorites(true)} tintColor="#E8903A" />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>🤍</Text>
            <Text style={styles.emptyTitle}>No favorites yet</Text>
            <Text style={styles.emptyDesc}>Save products you love by tapping the heart icon</Text>
            <TouchableOpacity style={styles.browseBtn} onPress={() => navigation.navigate("Products")}>
              <Text style={styles.browseBtnText}>Browse Products</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F5F0" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { padding: 16, paddingBottom: 40 },

  card: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    borderRadius: 16,
    marginBottom: 12,
    overflow: "hidden",
    shadowColor: "#1A1F36",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    alignItems: "center",
  },
  cardImage: { width: 90, height: 90, resizeMode: "cover" },
  cardInfo: { flex: 1, padding: 12 },
  category: { fontSize: 10, fontWeight: "700", color: "#E8903A", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 },
  title: { fontSize: 14, fontWeight: "600", color: "#1A1F36", lineHeight: 20, marginBottom: 6 },
  price: { fontSize: 16, fontWeight: "700", color: "#1A1F36" },
  removeBtn: { padding: 16 },

  empty: { alignItems: "center", paddingTop: 80 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#1A1F36", marginBottom: 8 },
  emptyDesc: { fontSize: 14, color: "#6B7280", textAlign: "center", paddingHorizontal: 32, lineHeight: 22, marginBottom: 24 },
  browseBtn: { backgroundColor: "#1A1F36", borderRadius: 50, paddingHorizontal: 24, paddingVertical: 14 },
  browseBtnText: { color: "#FFF", fontSize: 15, fontWeight: "700" },
});
