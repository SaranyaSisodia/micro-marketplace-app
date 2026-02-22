/**
 * context/AuthContext.js - Mobile Auth Context
 * Same concept as web version but adapted for React Native
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import api, { storeToken, removeToken, getToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = await getToken();
        if (token) {
          const response = await api.get("/auth/me");
          setUser(response.data.user);
        }
      } catch {
        await removeToken();
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    const { token, user: userData } = response.data;
    await storeToken(token);
    setUser(userData);
    return response.data;
  };

  const logout = async () => {
    await removeToken();
    setUser(null);
  };

  const updateFavorites = (favorites) => {
    setUser((prev) => ({ ...prev, favorites }));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateFavorites, isAuthenticated: !!user }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
