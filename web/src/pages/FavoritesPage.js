import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";
import ProductCard from "../components/ProductCard";

export default function FavoritesPage() {
  const nav = useNavigate();
  const [favs, setFavs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    api.get("/favorites")
      .then((r) => setFavs(r.data.data))
      .catch(() => setError("Failed to load favorites"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="container page">
      <div className="skel-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skel-card">
            <div className="skel" style={{ height:195 }} />
            <div style={{ padding:16, display:"flex", flexDirection:"column", gap:10 }}>
              <div className="skel" style={{ height:13, width:"38%" }} />
              <div className="skel" style={{ height:18 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="container page">
      <div className="ph">
        <h1>My Favorites</h1>
        <p>{favs.length === 0 ? "You haven't saved anything yet" : `${favs.length} saved product${favs.length !== 1 ? "s" : ""}`}</p>
      </div>
      {error && <div className="alert alert-err">⚠️ {error}</div>}
      {favs.length === 0 && !error ? (
        <div className="empty">
          <div className="empty-ico">🤍</div>
          <h3>No favorites yet</h3>
          <p>Click the ❤️ on any product to save it here</p>
          <button className="btn btn-navy btn-lg" onClick={() => nav("/products")}>Discover Products</button>
        </div>
      ) : (
        <div className="grid">{favs.map((p) => <ProductCard key={p._id} product={p} />)}</div>
      )}
    </div>
  );
}
