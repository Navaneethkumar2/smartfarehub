import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, getToken, setToken } from "../api.js";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());
  const [authModal, setAuthModal] = useState(null); // null | "login" | "register"

  useEffect(() => {
    if (!getToken()) return;
    api.get("/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const d = await api.post("/auth/login", { email, password });
    setToken(d.token);
    setUser(d.user);
    return d.user;
  }, []);

  const register = useCallback(async (fields) => {
    const d = await api.post("/auth/register", fields);
    setToken(d.token);
    setUser(d.user);
    return d.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (fields) => {
    const d = await api.put("/auth/me", fields);
    setUser(d.user);
    return d.user;
  }, []);

  const refreshUser = useCallback(async () => {
    const d = await api.get("/auth/me");
    setUser(d.user);
  }, []);

  const value = {
    user, loading, isLoggedIn: !!user, login, register, logout, updateProfile, refreshUser,
    authModal, openAuth: (mode = "login") => setAuthModal(mode), closeAuth: () => setAuthModal(null),
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
