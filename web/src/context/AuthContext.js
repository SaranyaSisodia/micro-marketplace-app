import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../utils/api";

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (localStorage.getItem("token")) {
        try { setUser((await api.get("/auth/me")).data.user); }
        catch  { localStorage.removeItem("token"); }
      }
      setLoading(false);
    })();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post("/auth/register", { name, email, password });
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => { localStorage.removeItem("token"); setUser(null); };

  const syncFavorites = (favorites) => setUser((u) => ({ ...u, favorites }));

  return (
    <Ctx.Provider value={{ user, loading, login, logout, register, syncFavorites, isAuth: !!user }}>
      {!loading && children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
