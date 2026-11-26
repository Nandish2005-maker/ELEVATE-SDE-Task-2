import { createContext, useCallback, useContext, useState } from "react";
import { api } from "../api/api";

const AuthContext = createContext(null);
const KEY = "cv_token";

// The backend checks the username and password and returns a token.
// We keep that token and send it with every admin request.
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  });

  // Throws an ApiError when the login fails (the login page shows the message)
  const login = async (username, password) => {
    const data = await api.login(username.trim(), password);
    localStorage.setItem(KEY, data.token);
    setToken(data.token);
  };

  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    setToken(null);
  }, []);

  return <AuthContext.Provider value={{ token, isAdmin: !!token, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
