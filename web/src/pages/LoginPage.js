import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [f, setF]     = useState({ email:"", password:"" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => { setF((p) => ({ ...p, [k]: e.target.value })); setErr(""); };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!f.email || !f.password) return setErr("Please fill in all fields");
    setLoading(true);
    try { await login(f.email, f.password); nav("/products", { replace: true }); }
    catch (e) { setErr(e.response?.data?.message || "Login failed"); }
    finally { setLoading(false); }
  };

  const demo = (type) => {
    setF(type === "admin"
      ? { email:"admin@marketplace.com", password:"admin123" }
      : { email:"user@marketplace.com",  password:"user1234" });
    setErr("");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">Market<span>Place</span></div>
        <p className="auth-sub">Sign in to your account</p>

        {err && <div className="alert alert-err">⚠️ {err}</div>}

        <form onSubmit={submit}>
          <div className="fgroup">
            <label className="flabel">Email</label>
            <input type="email" className="finput" value={f.email} onChange={set("email")} placeholder="you@example.com" disabled={loading} />
          </div>
          <div className="fgroup">
            <label className="flabel">Password</label>
            <input type="password" className="finput" value={f.password} onChange={set("password")} placeholder="••••••••" disabled={loading} />
          </div>
          <button type="submit" className="btn btn-navy btn-lg" style={{ width:"100%", marginTop:8 }} disabled={loading}>
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <div style={{ display:"flex", gap:8, marginTop:14 }}>
          <button className="btn btn-outline btn-sm" style={{ flex:1 }} onClick={() => demo("user")}>Demo User</button>
          <button className="btn btn-outline btn-sm" style={{ flex:1 }} onClick={() => demo("admin")}>Demo Admin</button>
        </div>

        <div className="auth-or"><span>or</span></div>
        <p style={{ textAlign:"center", fontSize:".9rem", color:"var(--t2)" }}>
          No account? <Link to="/register" style={{ color:"var(--navy)", fontWeight:600 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}
