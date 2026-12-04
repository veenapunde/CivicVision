import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(
    localStorage.getItem("token") ||
      localStorage.getItem("civicvision_token") ||
      null
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("user") ||
          localStorage.getItem("civicvision_user") ||
          "null"
      );
    } catch {
      return null;
    }
  });

  // ============================================================
  // LOGIN
  // ============================================================
  const login = (accessToken, userData) => {
    localStorage.setItem("token", accessToken);
    localStorage.setItem("civicvision_token", accessToken);

    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("civicvision_user", JSON.stringify(userData));

    setToken(accessToken);
    setUser(userData);
  };

  // ============================================================
  // LOGOUT (History-Safe)
  // ============================================================
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("civicvision_token");
    localStorage.removeItem("user");
    localStorage.removeItem("civicvision_user");
    sessionStorage.clear();

    setToken(null);
    setUser(null);

    // Current history entry ko /login se replace karein taaki Back button se dashboard na khule
    window.history.replaceState(null, "", "/login");
    window.location.replace("/login");
  };

  // ============================================================
  // CHECK AUTH ON PAGE LOAD & BACK-BUTTON RESTORE
  // ============================================================
  useEffect(() => {
    const syncAuth = () => {
      const storedToken =
        localStorage.getItem("token") ||
        localStorage.getItem("civicvision_token");

      const storedUser =
        localStorage.getItem("user") ||
        localStorage.getItem("civicvision_user");

      if (!storedToken || !storedUser) {
        setToken(null);
        setUser(null);
        return;
      }

      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    };

    syncAuth();
    window.addEventListener("storage", syncAuth);
    window.addEventListener("pageshow", syncAuth);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("pageshow", syncAuth);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        login,
        logout,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;