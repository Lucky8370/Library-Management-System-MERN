import React from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Eye, EyeOff, LibraryBig } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { errorMessage } from "../api/client";
const libraryImg =
  "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1500&q=85";
function AuthFrame({ children, subtitle }) {
  return (
    <div className="auth-page">
      <section
        className="auth-visual"
        style={{
          backgroundImage: `linear-gradient(90deg,rgba(9,18,39,.78),rgba(9,18,39,.16)),url(${libraryImg})`,
        }}
      >
        <div className="auth-brand">
          <BookOpen size={30} />
          <span>
            Library
            <br />
            <b>Management System</b>
          </span>
        </div>
        <div className="auth-visual-copy">
          <h1>
            Manage books.
            <br />
            Empower readers.
          </h1>
          <p>A simple, organized space for your library operations.</p>
          <div className="auth-feature">
            <span>
              <LibraryBig />
            </span>
            <div>
              <b>One place for your library</b>
              <small>Books, categories and transactions.</small>
            </div>
          </div>
        </div>
        <div className="auth-visual-foot">
          A smarter way to manage your library.
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-mobile-brand">
          <BookOpen /> Library Management System
        </div>
        <div className="auth-card">
          <div className="auth-icon">
            <BookOpen />
          </div>
          <h2>{subtitle}</h2>
          {children}
        </div>
      </section>
    </div>
  );
}
export function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const u = await login(form);
      nav(
        loc.state?.from?.pathname ||
          (u?.role === "student" ? "/books" : "/books"),
        { replace: true },
      );
    } catch (err) {
      setError(errorMessage(err, "Unable to sign in."));
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthFrame subtitle="Welcome Back">
      <p className="auth-subtitle">Login to your library account</p>
      <form onSubmit={submit}>
        <label>Email Address</label>
        <input
          className="form-control auth-input"
          type="email"
          required
          placeholder="Enter your email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <label>Password</label>
        <div className="password-wrap">
          <input
            className="form-control auth-input"
            type={show ? "text" : "password"}
            required
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button type="button" onClick={() => setShow(!show)}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {error && <div className="form-error">{error}</div>}
        <button className="btn btn-primary auth-submit" disabled={busy}>
          {busy ? "Signing in…" : "Login"} <span>→</span>
        </button>
      </form>
      <div className="auth-switch">
        Don't have an account? <Link to="/register">Register</Link>
      </div>
    </AuthFrame>
  );
}
export function RegisterPage() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
  });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(form);
      nav("/login", { replace: true, state: { registered: true } });
    } catch (err) {
      setError(errorMessage(err, "Unable to create account."));
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthFrame subtitle="Create Account">
      <p className="auth-subtitle">Register for your library account</p>
      <form onSubmit={submit}>
        <label>Full Name</label>
        <input
          className="form-control auth-input"
          required
          placeholder="Enter your full name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <label>
          Phone Number <span className="optional">(Optional)</span>
        </label>
        <input
          className="form-control auth-input"
          type="tel"
          placeholder="Enter phone number"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <label>Email Address</label>
        <input
          className="form-control auth-input"
          type="email"
          required
          placeholder="Enter your email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <label>Password</label>
        <div className="password-wrap">
          <input
            className="form-control auth-input"
            type={show ? "text" : "password"}
            minLength="6"
            required
            placeholder="Create a password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button type="button" onClick={() => setShow(!show)}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {error && <div className="form-error">{error}</div>}
        <button className="btn btn-primary auth-submit" disabled={busy}>
          {busy ? "Creating account…" : "Create Account"} <span>→</span>
        </button>
      </form>
      <div className="auth-switch">
        Already have an account? <Link to="/login">Login</Link>
      </div>
    </AuthFrame>
  );
}
