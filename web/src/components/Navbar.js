import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAuth } = useAuth();
  const nav = useNavigate();
  if (!isAuth) return null;
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">Market<span>Place</span></Link>
        <div className="nav-links">
          <NavLink to="/products"  className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>🛍️ Products</NavLink>
          <NavLink to="/favorites" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>❤️ Favorites</NavLink>
        </div>
        <div className="nav-right">
          <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <span className="nav-name">{user?.name}</span>
          <button className="btn btn-outline btn-sm" onClick={() => { logout(); nav("/login"); }}>Sign Out</button>
        </div>
      </div>
    </nav>
  );
}
