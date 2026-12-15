import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi, setUnauthorizedHandler, tokenStore } from "../services/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!tokenStore.get()); // true while restoring a session
  const [sessionMessage, setSessionMessage] = useState("");

  const logout = useCallback((message = "") => {
    tokenStore.clear();
    setUser(null);
    setSessionMessage(message);
  }, []);

  // Restore the session on page load by asking the server who the token belongs to.
  useEffect(() => {
    setUnauthorizedHandler((code) =>
      logout(code === "TOKEN_EXPIRED" ? "Your session has expired. Please log in again." : "Your session is no longer valid. Please log in again.")
    );
    if (!tokenStore.get()) return;
    authApi.profile().then((r) => setUser(r.user)).catch(() => tokenStore.clear()).finally(() => setLoading(false));
  }, [logout]);

  const login = async (email, password) => {
    const r = await authApi.login({ email, password });
    tokenStore.set(r.token);
    setUser(r.user);
    setSessionMessage("");
    return r.user;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, sessionMessage, clearSessionMessage: () => setSessionMessage(""), isRole: (...r) => !!user && r.includes(user.role) }}>
      {children}
    </AuthContext.Provider>
  );
}
