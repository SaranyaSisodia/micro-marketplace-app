import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar          from "./components/Navbar";
import LoginPage       from "./pages/LoginPage";
import RegisterPage    from "./pages/RegisterPage";
import ProductsPage    from "./pages/ProductsPage";
import ProductDetail   from "./pages/ProductDetailPage";
import FavoritesPage   from "./pages/FavoritesPage";
import "./App.css";

function Guard({ children }) {
  const { isAuth } = useAuth();
  return isAuth ? <>{children}</> : <Navigate to="/login" replace />;
}

function Shell({ children }) {
  return <><Navbar /><main style={{ paddingTop: 72 }}>{children}</main></>;
}

function Routes_() {
  return (
    <Routes>
      <Route path="/login"        element={<LoginPage />} />
      <Route path="/register"     element={<RegisterPage />} />
      <Route path="/"             element={<Guard><Shell><ProductsPage /></Shell></Guard>} />
      <Route path="/products"     element={<Guard><Shell><ProductsPage /></Shell></Guard>} />
      <Route path="/products/:id" element={<Guard><Shell><ProductDetail /></Shell></Guard>} />
      <Route path="/favorites"    element={<Guard><Shell><FavoritesPage /></Shell></Guard>} />
      <Route path="*"             element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes_ />
      </BrowserRouter>
    </AuthProvider>
  );
}
