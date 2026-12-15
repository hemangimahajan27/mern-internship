import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi, setUnauthorizedHandler, tokenStore } from "../services/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!tokenStore.get()); // true while restoring a session
  const [sessionMessage, setSessionMessage] = useState("");

  // Forget everything about the session locally.
  const clearSession = useCallback((message = "") => {
    tokenStore.clear();
    setUser(null);
    setSessionMessage(message);
  }, []);

  useEffect(() => {
    // Any protected request that comes back 401 with an expired / invalid / revoked token logs the user out here.
    setUnauthorizedHandler((code) =>
      clearSession(
        code === "TOKEN_EXPIRED" ? "Your session has expired. Please log in again."
        : code === "TOKEN_REVOKED" ? "You were signed out. Please log in again."
        : "Your session is no longer valid. Please log in again."
      )
    );
    if (!tokenStore.get()) return;
    authApi.profile().then((r) => setUser(r.user)).catch(() => tokenStore.clear()).finally(() => setLoading(false));
  }, [clearSession]);

  // If the token is removed in another tab (for example that tab logged out), this tab logs out too.
  useEffect(() => {
    const onStorage = (e) => { if (e.key === "cc_token" && !e.newValue) setUser(null); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = async (email, password) => {
    const r = await authApi.login({ email, password });
    tokenStore.set(r.token);
    setUser(r.user);
    setSessionMessage("");
    return r.user;
  };

  // User-initiated logout: tell the server to invalidate the token (best effort), then clear local state either way.
  const logout = useCallback(async () => {
    try { if (tokenStore.get()) await authApi.logout(); } catch { /* offline or already expired: still log out locally */ }
    clearSession("");
  }, [clearSession]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, sessionMessage, clearSessionMessage: () => setSessionMessage(""), isRole: (...r) => !!user && r.includes(user.role) }}>
      {children}
    </AuthContext.Provider>
  );
}
