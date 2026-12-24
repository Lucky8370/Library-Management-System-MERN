import React from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

function decodeToken(token) {
  try {
    let part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    part += "=".repeat((4 - (part.length % 4)) % 4);
    return JSON.parse(decodeURIComponent(escape(atob(part))));
  } catch {
    return null;
  }
}
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem("lms_access_token"),
  );
  const user = useMemo(() => (token ? decodeToken(token) : null), [token]);
  const [authError, setAuthError] = useState("");
  useEffect(() => {
    const logoutOnExpiry = () => {
      localStorage.removeItem("lms_access_token");
      setToken(null);
    };
    window.addEventListener("lms:unauthorized", logoutOnExpiry);
    return () => window.removeEventListener("lms:unauthorized", logoutOnExpiry);
  }, []);
  const login = async (credentials) => {
    setAuthError("");
    const { data } = await api.post("/auth/login", credentials);
    localStorage.setItem("lms_access_token", data.accessToken);
    setToken(data.accessToken);
    return decodeToken(data.accessToken);
  };
  const register = async (details) =>
    (await api.post("/auth/register", details)).data;
  const logout = () => {
    localStorage.removeItem("lms_access_token");
    setToken(null);
  };
  return (
    <AuthContext.Provider
      value={{ token, user, login, register, logout, authError, setAuthError }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
