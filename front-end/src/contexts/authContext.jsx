import React, { createContext, useState, useEffect, useContext } from "react";
import { useMsal } from "@azure/msal-react";
import { apiClient } from "@/api/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const { instance, accounts, inProgress } = useMsal();
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadUserProfile = async () => {
    try {
      const profileResponse = await apiClient.get("/users/me/");
      setUser(profileResponse.data);
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Failed to load user profile:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // only run this after MSAL has finished initializing
    if (inProgress !== "none") return;

    const init = async () => {
      setLoading(true);
      if (accounts && accounts.length > 0) {
        setUser(accounts[0]);
        await loadUserProfile();
      } else {
        setUser(null);
        setIsAuthenticated(false);
        setLoading(false);
      }
    };
    init();
  }, [accounts, inProgress]);

  const login = async () => {
    const loginRequest = { scopes: ["openid", "profile", "email"] };
    try {
      await instance.loginRedirect(loginRequest);
    } catch (ex) {
      console.error("Login failed", ex);
      if (ex.errorCode === "user_cancelled") {
        console.warn("User closed the login popup");
      }
    }
  };

  const logout = async () => {
    setUser(null);
    setIsAuthenticated(false);
    await instance.logoutRedirect({
      postLogoutRedirectUri: window.location.origin,
    });
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
