import { createContext, useContext, useEffect, useState } from "react";
import { login as loginApi, logout as logoutApi } from "../api/authApi";
import { refreshAccessToken, setOnSessionExpired } from "../api/axiosInstance";
import {
  clearStoredToken,
  getStoredToken,
  getUserFromToken,
  isTokenExpired,
  setStoredToken,
} from "../utils/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [authNotice, setAuthNotice] = useState("");

  useEffect(() => {
    setOnSessionExpired((message) => {
      clearStoredToken();
      setUser(null);
      setAuthNotice(message || "Your session has expired. Please sign in again.");
    });

    async function initAuth() {
      const token = getStoredToken();
      if (!token) {
        setInitializing(false);
        return;
      }

      if (!isTokenExpired(token, 5)) {
        const parsedUser = getUserFromToken(token);
        if (parsedUser) {
          setUser(parsedUser);
          setInitializing(false);
          return;
        }
      }

      try {
        const newToken = await refreshAccessToken();
        setUser(getUserFromToken(newToken));
      } catch {
        clearStoredToken();
        setUser(null);
      } finally {
        setInitializing(false);
      }
    }

    initAuth();

    return () => {
      setOnSessionExpired(null);
    };
  }, []);

  async function login(username, password) {
    const data = await loginApi({ username, password });
    if (!data?.token) {
      throw new Error("Login response did not include an access token.");
    }
    setStoredToken(data.token);
    const parsedUser = getUserFromToken(data.token);
    if (!parsedUser) {
      clearStoredToken();
      throw new Error("Invalid access token received from server.");
    }
    setUser(parsedUser);
    setAuthNotice("");
    return parsedUser;
  }

  async function logout() {
    try {
      await logoutApi();
    } catch {
      // Clear client session even if logout endpoint fails
    } finally {
      clearStoredToken();
      setUser(null);
    }
  }

  function clearAuthNotice() {
    setAuthNotice("");
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        initializing,
        authNotice,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "ADMIN",
        isEmployee: user?.role === "EMPLOYEE",
        login,
        logout,
        clearAuthNotice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
