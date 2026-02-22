import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useFavorites } from "../hooks/useFavorites";

export default function ProductDetailPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { isFav, toggle, busy } = useFavorites();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [notice, setNotice]   = useState("");

  useEffect(() => {
    api.get(`/products/${id}`)
      .then((r) => setProduct(r.data.data))
      .catch((e) => setError(e.response?.status === 404 ? "Product not found" : "Failed to load"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleFav = async () => {
    try {
      const now = await toggle(product._id);
      setNotice(now ? "❤️ Added to favorites!" : "💔 Removed from favorites");
      setTimeout(() => setNotice(""), 2500);
    } catch { setNotice("Please log in first"); setTimeout(() => setNotice(""), 2500); }
  };

  if (loading) return (
    <div className="container">
      <div className="detail">
        <div className="skel" style={{ borderRadius:20, aspectRatio:"1" }} />
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {[50,100,35,70,80,70,100,100].map((w,i) => <div key={i} className="skel" style={{ height:18, width:`${w}%` }} />)}
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="container page">
      <div className="empty"><div className="empty-ico">😕</div><h3>{error}</h3>
        <button className="btn btn-navy" style={{ marginTop:16 }} onClick={() => nav(-1)}>Go Back</button>
      </div>
    </div>
  );

  const faved = isFav(product._id);
  const loadingFav = busy === product._id;

  return (
    <div className="container">
      <div className="breadcrumb">
        <button className="bread-link" onClick={() => nav("/products")}>Products</button>
        <span>›</span><span style={{ color:"var(--t2)" }}>{product.category}</span>
        <span>›</span><span style={{ color:"var(--t1)", fontWeight:500 }}>{product.title.slice(0,40)}…</span>
      </div>

      <div className="detail">
        <div>
          <img src={product.image} alt={product.title} className="detail-img" />
        </div>
        <div>
          <span className="badge">{product.category}</span>
          <h1>{product.title}</h1>
          <div style={{ display:"flex", alignItems:"center", gap:8, margin:"8px 0 16px" }}>
            <span style={{ color:"#F59E0B", fontSize:"1.1rem" }}>{"★".repeat(Math.floor(product.rating || 0))}</span>
            <span style={{ fontWeight:600 }}>{(product.rating||0).toFixed(1)}</span>
            <span style={{ color:"var(--t3)" }}>/ 5.0</span>
          </div>
          <div className="detail-price">${product.price.toFixed(2)}</div>
          <div className="meta">
            <div className="meta-item">
              <span className="meta-label">Stock</span>
              <span className="meta-val" style={{ color: product.stock > 0 ? "var(--green)" : "var(--red)" }}>
                {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
              </span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Category</span>
              <span className="meta-val">{product.category}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Added</span>
              <span className="meta-val">{new Date(product.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
          <p className="detail-desc">{product.description}</p>
          {notice && <div className={`alert ${notice.includes("❤️") ? "alert-ok" : "alert-err"}`}>{notice}</div>}
          <div className="detail-actions">
            <button className={`btn btn-lg ${faved ? "btn-outline" : "btn-amber"}`} onClick={handleFav} disabled={loadingFav} style={{ flex:1 }}>
              {loadingFav ? "…" : faved ? "❤️ Saved" : "🤍 Save"}
            </button>
            <button className="btn btn-navy btn-lg" style={{ flex:1 }}>🛒 Add to Cart</button>
          </div>
          <button className="btn btn-outline" style={{ marginTop:14, width:"100%" }} onClick={() => nav(-1)}>← Go Back</button>
        </div>
      </div>
    </div>
  );
}
