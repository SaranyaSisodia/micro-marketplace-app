import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const nav = useNavigate();
  const { register } = useAuth();
  const [f, setF]     = useState({ name:"", email:"", password:"", confirm:"" });
  const [errs, setErrs] = useState({});
  const [serverErr, setServerErr] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => { setF((p) => ({ ...p, [k]: e.target.value })); setErrs((p) => ({ ...p, [k]:"" })); };

  const validate = () => {
    const e = {};
    if (!f.name.trim() || f.name.length < 2) e.name = "Name min 2 chars";
    if (!/\S+@\S+\.\S+/.test(f.email))       e.email = "Valid email required";
    if (f.password.length < 6)               e.password = "Min 6 characters";
    else if (!/\d/.test(f.password))          e.password = "Must include a number";
    if (f.password !== f.confirm)            e.confirm = "Passwords do not match";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) return setErrs(e);
    setLoading(true);
    try { await register(f.name, f.email, f.password); nav("/products", { replace: true }); }
    catch (e) { setServerErr(e.response?.data?.message || "Registration failed"); }
    finally { setLoading(false); }
  };

  const F = ({ id, label, type="text", placeholder }) => (
    <div className="fgroup">
      <label className="flabel">{label}</label>
      <input type={type} className={`finput ${errs[id] ? "err" : ""}`} value={f[id]} onChange={set(id)} placeholder={placeholder} disabled={loading} />
      {errs[id] && <span className="ferr">⚠️ {errs[id]}</span>}
    </div>
  );

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">Market<span>Place</span></div>
        <p className="auth-sub">Create your account</p>
        {serverErr && <div className="alert alert-err">⚠️ {serverErr}</div>}
        <form onSubmit={submit} noValidate>
          <F id="name"     label="Full Name"        placeholder="John Doe" />
          <F id="email"    label="Email"            type="email"    placeholder="you@example.com" />
          <F id="password" label="Password"         type="password" placeholder="Min 6 chars + a number" />
          <F id="confirm"  label="Confirm Password" type="password" placeholder="Re-enter password" />
          <button type="submit" className="btn btn-navy btn-lg" style={{ width:"100%", marginTop:8 }} disabled={loading}>
            {loading ? "Creating…" : "Create Account"}
          </button>
        </form>
        <div className="auth-or"><span>or</span></div>
        <p style={{ textAlign:"center", fontSize:".9rem", color:"var(--t2)" }}>
          Have an account? <Link to="/login" style={{ color:"var(--navy)", fontWeight:600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
