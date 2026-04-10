import { createContext, useState, useEffect, useRef } from "react";
import { loginRequest } from "../api/auth";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    if (token && username) setUser({ token, username });
  }, []);

  const login = async (username, password) => {
    const res = await loginRequest(username, password);
    const { access_token } = res.data;
    localStorage.setItem("token", access_token);
    localStorage.setItem("username", username);
    setUser({ token: access_token, username });
    // Auto-logout after 29 min (token expires at 30 min)
    timerRef.current = setTimeout(logout, 29 * 60 * 1000);
  };

  const logout = () => {
    clearTimeout(timerRef.current);
    localStorage.clear();
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
