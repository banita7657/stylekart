import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";
import { clearTokens, getRefreshToken, setTokens } from "../utils/tokenStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getRefreshToken()));

  // On first load: if we have saved tokens, ask Django who we are
  useEffect(() => {
    if (!getRefreshToken()) return;

    async function loadUser() {
      try {
        const response = await api.get("/auth/me/");
        setUser(response.data);
      } catch {
        clearTokens();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  // If the Axios interceptor could not refresh the token, log out here too
  useEffect(() => {
    function handleForcedLogout() {
      setUser(null);
    }
    window.addEventListener("auth:logout", handleForcedLogout);
    return () => window.removeEventListener("auth:logout", handleForcedLogout);
  }, []);

  async function login(email, password) {
    const response = await api.post("/auth/login/", { email, password });
    setTokens(response.data.access, response.data.refresh);
    setUser(response.data.user);
    return response.data.user;
  }

  async function signup(formData) {
    const response = await api.post("/auth/register/", formData);
    setTokens(response.data.access, response.data.refresh);
    setUser(response.data.user);
    return response.data.user;
  }

  async function logout() {
    const refresh = getRefreshToken();
    try {
      if (refresh) {
        await api.post("/auth/logout/", { refresh });
      }
    } catch {
      // Even if the server call fails, we still log out in the browser.
    } finally {
      clearTokens();
      setUser(null);
    }
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    loading,
    login,
    signup,
    logout,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}

