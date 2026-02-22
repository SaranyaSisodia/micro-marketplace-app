/**
 * screens/ProductsScreen.js
 * Product listing with search, pull-to-refresh, pagination
 *
 * KEY REACT NATIVE COMPONENTS:
 * - FlatList: Optimized scrollable list (only renders visible items)
 *   Better than mapping over an array in a ScrollView for long lists
 * - RefreshControl: Pull-to-refresh functionality
 * - TextInput: Native text input field
 */

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl, Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function ProductsScreen({ navigation }) {
  const { user, updateFavorites } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const debounceTimer = useRef(null);

  const isFavorited = (productId) => {
    return user?.favorites?.some((f) => {
      const id = typeof f === "string" ? f : f?._id;
      return id === productId;
    });
  };

  const fetchProducts = useCallback(async (pageNum = 1, refresh = false) => {
    if (pageNum === 1) refresh ? setRefreshing(true) : setLoading(true);
    else setLoadingMore(true);

    try {
      const params = { page: pageNum, limit: 10 };
      if (searchQuery) params.search = searchQuery;

      const res = await api.get("/products", { params });
      const newProducts = res.data.data;

      setProducts((prev) => pageNum === 1 ? newProducts : [...prev, ...newProducts]);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, [searchQuery]);

  useEffect(() => { fetchProducts(1); }, [fetchProducts]);

  const handleSearchChange = (text) => {
    setSearchInput(text);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setSearchQuery(text);
      setPage(1);
    }, 600);
  };

  const onRefresh = () => { fetchProducts(1, true); };

  const loadMore = () => {
    if (pagination?.hasNextPage && !loadingMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchProducts(nextPage);
    }
  };

  const toggleFavorite = async (productId) => {
    const isAlreadyFav = isFavorited(productId);
    try {
      if (isAlreadyFav) {
        await api.delete(`/favorites/${productId}`);
        const updated = (user?.favorites || []).filter((f) => {
          const id = typeof f === "string" ? f : f?._id;
          return id !== productId;
        });
        updateFavorites(updated);
      } else {
        await api.post(`/favorites/${productId}`);
        updateFavorites([...(user?.favorites || []), productId]);
      }
    } catch (err) {
      console.error("Toggle favorite error:", err);
    }
  };

  // Renders each product card in the FlatList
  const renderProduct = ({ item }) => {
    const fav = isFavorited(item._id);
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate("ProductDetail", { product: item })}
        activeOpacity={0.9}
      >
        <Image
          source={{ uri: item.image }}
          style={styles.cardImage}
          defaultSource={require("../../assets/placeholder.png")}
        />
        <TouchableOpacity
          style={styles.heartBtn}
          onPress={() => toggleFavorite(item._id)}
          hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }} // Increase tap area
        >
          <Ionicons name={fav ? "heart" : "heart-outline"} size={20} color={fav ? "#E85B4A" : "#FFF"} />
        </TouchableOpacity>

        <View style={styles.cardBody}>
          <Text style={styles.cardCategory}>{item.category}</Text>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          <View style={styles.cardFooter}>
            <Text style={styles.cardPrice}>${item.price.toFixed(2)}</Text>
            <View style={styles.rating}>
              <Ionicons name="star" size={12} color="#F59E0B" />
              <Text style={styles.ratingText}>{(item.rating || 0).toFixed(1)}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={18} color="#9CA3AF" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#9CA3AF"
          value={searchInput}
          onChangeText={handleSearchChange}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Product List */}
      {loading ? (
        <ActivityIndicator size="large" color="#E8903A" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={products}
          renderItem={renderProduct}
          keyExtractor={(item) => item._id}
          numColumns={2} // 2-column grid!
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E8903A" />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.3} // Load more when 30% from bottom
          ListFooterComponent={loadingMore ? <ActivityIndicator color="#E8903A" style={{ margin: 16 }} /> : null}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyTitle}>No products found</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F5F0" },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 50,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: "#E5E0D8",
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, height: 44, fontSize: 15, color: "#1A1F36" },
  list: { padding: 8, paddingBottom: 80 },
  row: { justifyContent: "space-between", paddingHorizontal: 8 },

  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    marginBottom: 16,
    width: "48%",
    overflow: "hidden",
    shadowColor: "#1A1F36",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3, // Android shadow
  },
  cardImage: { width: "100%", aspectRatio: 1, resizeMode: "cover" },
  heartBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 50,
    padding: 6,
  },
  cardBody: { padding: 10 },
  cardCategory: { fontSize: 10, fontWeight: "700", color: "#E8903A", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2 },
  cardTitle: { fontSize: 13, fontWeight: "600", color: "#1A1F36", marginBottom: 6, lineHeight: 18 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardPrice: { fontSize: 15, fontWeight: "700", color: "#1A1F36" },
  rating: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingText: { fontSize: 11, color: "#6B7280" },

  empty: { alignItems: "center", paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: "#6B7280" },
});
