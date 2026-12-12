import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("rg_theme") || "light";
  });
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("rg_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    showToast(`Switched to ${nextTheme === "light" ? "Light" : "Dark"} Mode`);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 2800);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, showToast }}>
      {children}
      {toastMessage && (
        <div className="rg-global-toast" role="status">
          <span className="rg-toast-dot" />
          <span>{toastMessage}</span>
        </div>
      )}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);