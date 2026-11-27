import { createContext, useContext, useEffect, useState } from "react";
import auth from "../api/auth.js";
import authApi from "../api/auth.api.js";
const AuthContext = createContext(null);
function expiry(token) {
  try { return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp * 1000; }
  catch { return 0; }
}
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => auth.isAuthenticated() || null);
  const [checking, setChecking] = useState(() => Boolean(auth.isAuthenticated()?.token));
  const login = data => { auth.authenticate(data); setSession(data); setChecking(false); };
  const logout = async () => {
    try { await auth.clearJWT(); }
    finally { setSession(null); setChecking(false); }
  };
  const token = session?.token;
  useEffect(() => {
    if (!token) { setChecking(false); return; }
    let active = true;
    const clear = () => { if (active) { sessionStorage.removeItem("jwt"); setSession(null); setChecking(false); } };
    const remaining = expiry(token) - Date.now();
    if (!(remaining > 0)) { clear(); return; }
    const timer = setTimeout(clear, remaining);
    authApi.me(token).then(user => {
      if (active) { const data = { token, user }; auth.authenticate(data); setSession(data); setChecking(false); }
    }).catch(clear);
    return () => { active = false; clearTimeout(timer); };
  }, [token]);
  const isAuthenticated = Boolean(token);
  return <AuthContext.Provider value={{ session, user: session?.user || null, token: token || null,
    checking, isAuthenticated, isAdmin: isAuthenticated && session?.user?.role === "admin", login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
