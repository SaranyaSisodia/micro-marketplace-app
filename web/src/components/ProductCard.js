import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFavorites } from "../hooks/useFavorites";

export default function ProductCard({ product }) {
  const nav = useNavigate();
  const { isFav, toggle, busy } = useFavorites();
  const [pop, setPop]     = useState(false);
  const [msg, setMsg]     = useState("");
  const faved = isFav(product._id);

  const handleHeart = async (e) => {
    e.stopPropagation();
    if (busy === product._id) return;
    setPop(true);
    try {
      const now = await toggle(product._id);
      setMsg(now ? "❤️ Saved!" : "💔 Removed");
    } catch { setMsg("🔒 Log in first"); }
    setTimeout(() => { setPop(false); setMsg(""); }, 1400);
  };

  return (
    <article className="card" onClick={() => nav(`/products/${product._id}`)}>
      <div style={{ position:"relative" }}>
        {/* image — product._image is a base64 data URI stored in MongoDB */}
        <img src={product.image} alt={product.title} className="card-img" />
        <button
          className={`heart-btn ${pop ? "popping" : ""}`}
          onClick={handleHeart}
          title={faved ? "Remove from favorites" : "Add to favorites"}
        >
          {busy === product._id ? "⏳" : faved ? "❤️" : "🤍"}
        </button>
        {msg && (
          <div style={{
            position:"absolute",bottom:8,left:"50%",transform:"translateX(-50%)",
            background:"rgba(0,0,0,.72)",color:"#fff",padding:"4px 12px",
            borderRadius:99,fontSize:".75rem",whiteSpace:"nowrap",pointerEvents:"none",zIndex:9
          }}>{msg}</div>
        )}
      </div>
      <div className="card-body">
        <div className="card-cat">{product.category}</div>
        <h3 className="card-title">{product.title}</h3>
        <div className="card-foot">
          <span className="card-price">${product.price.toFixed(2)}</span>
          <div className="stars">
            <span style={{ color:"#F59E0B" }}>★</span>
            <span>{(product.rating || 0).toFixed(1)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
