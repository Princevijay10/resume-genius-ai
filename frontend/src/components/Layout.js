import React, { createContext, useContext } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import "./Layout.css";

const InsideLayoutContext = createContext(false);

const Layout = ({ children }) => {
  const isAlreadyInsideLayout = useContext(InsideLayoutContext);

  if (isAlreadyInsideLayout) {
    return <>{children}</>;
  }

  return (
    <InsideLayoutContext.Provider value={true}>
      <div className="rg-app-shell">
        <Sidebar />
        <div className="rg-main-area">
          <Navbar />
          <main className="rg-content-container">{children}</main>
        </div>
      </div>
    </InsideLayoutContext.Provider>
  );
};

export default Layout;