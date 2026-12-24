import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Tags,
  ArrowLeftRight,
  LogOut,
  Menu,
  Library,
  UserRound,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useState } from "react";
export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const staff = ["admin", "librarian"].includes(user?.role);
  const leave = () => {
    logout();
    navigate("/login");
  };
  const nav = (
    <>
      <NavLink
        to="/books"
        onClick={() => setMobileOpen(false)}
        className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
      >
        <BookOpen size={18} />
        Books
      </NavLink>
      <NavLink
        to="/categories"
        onClick={() => setMobileOpen(false)}
        className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
      >
        <Tags size={18} />
        Categories
      </NavLink>
      <NavLink
        to={staff ? "/transactions" : "/my-transactions"}
        onClick={() => setMobileOpen(false)}
        className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
      >
        <ArrowLeftRight size={18} />
        {staff ? "Transactions" : "My Transactions"}
      </NavLink>
    </>
  );
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">
            <BookOpen size={21} />
          </span>
          <span>
            Library
            <br />
            <b>Management System</b>
          </span>
        </div>
        <div className="sidebar-caption">WORKSPACE</div>
        <nav>{nav}</nav>
        <button className="side-link logout-link" onClick={leave}>
          <LogOut size={18} />
          Logout
        </button>
        <div className="sidebar-foot">
          Library Management System
          <br />
          <span>Manage your library with ease.</span>
        </div>
      </aside>
      {mobileOpen && (
        <button
          className="mobile-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        />
      )}
      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <Menu />
          </button>
          <div className="topbar-crumb">
            <Library size={17} />
            <span>Library</span>
            <span className="crumb-slash">/</span>
            <span className="crumb-current">Workspace</span>
          </div>
          <div className="profile-chip">
            <span className="avatar">
              <UserRound size={17} />
            </span>
            <span>
              <b>{user?.role || "User"}</b>
              <small>
                {user?.role === "admin"
                  ? "Administrator"
                  : user?.role === "librarian"
                    ? "Librarian"
                    : "Student"}
              </small>
            </span>
          </div>
        </header>
        <div className="page-wrap">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
