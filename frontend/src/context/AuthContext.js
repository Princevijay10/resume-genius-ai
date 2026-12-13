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

  const [token, setToken] = useState(
    () => localStorage.getItem("rg_token") || localStorage.getItem("token") || ""
  );

  useEffect(() => {
    if (user && !user.isGuest) {
      localStorage.setItem("rg_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("rg_user");
    }
  }, [user]);

  const login = (userData, authToken) => {
    const isAdmin =
      Boolean(userData?.isAdmin) || userData?.role === "admin";
    const loggedInUser = {
      ...userData,
      isAdmin,
      isGuest: false,
    };
    setUser(loggedInUser);
    if (authToken) {
      setToken(authToken);
      localStorage.setItem("rg_token", authToken);
      localStorage.setItem("token", authToken);
    }
    window.dispatchEvent(new Event("rg_notif_updated"));
  };

  const logout = () => {
    setUser(GUEST_USER);
    setToken("");
    localStorage.removeItem("rg_user");
    localStorage.removeItem("rg_token");
    localStorage.removeItem("token");
    localStorage.removeItem("rg_notifications");
    localStorage.removeItem("rg_notifications_guest");
    window.dispatchEvent(new Event("rg_notif_updated"));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAdmin: Boolean(user?.isAdmin || user?.role === "admin"),
        isGuest: Boolean(user?.isGuest),
        isAuthenticated: Boolean(user && !user.isGuest && token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);