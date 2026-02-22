import React, { useState, useEffect, useCallback, useRef } from "react";
import api from "../utils/api";
import ProductCard from "../components/ProductCard";

const CATS = ["All","Electronics","Clothing","Books","Home & Garden","Sports","Toys","Beauty","Food","Other"];

function Skeleton() {
  return (
    <div className="skel-card">
      <div className="skel" style={{ height:195 }} />
      <div style={{ padding:16, display:"flex", flexDirection:"column", gap:10 }}>
        <div className="skel" style={{ height:13, width:"38%" }} />
        <div className="skel" style={{ height:18 }} />
        <div className="skel" style={{ height:13, width:"55%" }} />
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [searchText, setSearchText] = useState("");
  const [search, setSearch]       = useState("");
  const [cat, setCat]             = useState("All");
  const [sortBy, setSortBy]       = useState("createdAt");
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(null);
  const debounce = useRef(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const params = { page, limit: 8, sortBy, sortOrder: "desc" };
      if (search) params.search = search;
      if (cat !== "All") params.category = cat;
      const { data } = await api.get("/products", { params });
      setProducts(data.data);
      setPages(data.pagination);
    } catch { setError("Failed to load products. Is the backend running?"); }
    finally { setLoading(false); }
  }, [page, search, cat, sortBy]);

  useEffect(() => { load(); }, [load]);

  const onSearch = (e) => {
    setSearchText(e.target.value);
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => { setSearch(e.target.value); setPage(1); }, 500);
  };

  const Pagination = () => {
    if (!pages || pages.totalPages <= 1) return null;
    const { currentPage: cp, totalPages: tp } = pages;
    const nums = [];
    for (let i = 1; i <= tp; i++) {
      if (i === 1 || i === tp || (i >= cp - 1 && i <= cp + 1)) nums.push(i);
      else if (nums[nums.length - 1] !== "…") nums.push("…");
    }
    return (
      <div className="pages">
        <button className="page-btn" disabled={!pages.hasPrevPage} onClick={() => setPage(cp - 1)}>←</button>
        {nums.map((n, i) => n === "…"
          ? <span key={i} style={{ color:"var(--t3)", padding:"0 4px" }}>…</span>
          : <button key={n} className={`page-btn ${n === cp ? "active" : ""}`} onClick={() => setPage(n)}>{n}</button>
        )}
        <button className="page-btn" disabled={!pages.hasNextPage} onClick={() => setPage(cp + 1)}>→</button>
      </div>
    );
  };

  return (
    <div className="container page">
      <div className="ph">
        <h1>Discover Products</h1>
        <p>{pages ? `${pages.totalCount} products available` : "Browse our collection"}</p>
      </div>

      <div className="controls">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input className="search-input" type="search" placeholder="Search products…" value={searchText} onChange={onSearch} />
        </div>
        <select className="sel" value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }}>
          {CATS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="sel" value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }}>
          <option value="createdAt">Newest First</option>
          <option value="price">Price High→Low</option>
          <option value="rating">Top Rated</option>
        </select>
        {pages && <span className="count">{pages.totalCount} results</span>}
      </div>

      {error && <div className="alert alert-err">⚠️ {error} <button onClick={load} style={{ marginLeft:"auto", background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>Retry</button></div>}

      {loading && <div className="skel-grid">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} />)}</div>}

      {!loading && !error && products.length === 0 && (
        <div className="empty">
          <div className="empty-ico">🔍</div>
          <h3>No products found</h3>
          <p>Try adjusting your search or filters</p>
          <button className="btn btn-navy" onClick={() => { setSearchText(""); setSearch(""); setCat("All"); setPage(1); }}>Clear Filters</button>
        </div>
      )}

      {!loading && products.length > 0 && (
        <>
          <div className="grid">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          <Pagination />
        </>
      )}
    </div>
  );
}
