import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

const GUEST_USER = {
  _id: "guest",
  name: "Guest User",
  email: "guest@resumegenius.ai",
  isGuest: true,
  isAdmin: false,
  plan: "Free Guest Access",
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("rg_user");
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        return GUEST_USER;
      }
    }
    return GUEST_USER;
  });

  const [token, setToken] = useState(() => localStorage.getItem("rg_token") || "");

  useEffect(() => {
    if (user && !user.isGuest) {
      localStorage.setItem("rg_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("rg_user");
    }
  }, [user]);

  const login = (userData, authToken) => {
    const loggedInUser = { ...userData, isGuest: false };
    setUser(loggedInUser);
    if (authToken) {
      setToken(authToken);
      localStorage.setItem("rg_token", authToken);
    }
  };

  const logout = () => {
    setUser(GUEST_USER);
    setToken("");
    localStorage.removeItem("rg_user");
    localStorage.removeItem("rg_token");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isGuest: Boolean(user?.isGuest),
        isAuthenticated: Boolean(user && !user.isGuest),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);