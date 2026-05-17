import Sidebar from "./Sidebar";

function Layout({ children, title, subtitle }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {(title || subtitle) && (
          <header className="page-header">
            {title && <h1>{title}</h1>}
            {subtitle && <p className="muted">{subtitle}</p>}
          </header>
        )}
        {children}
      </main>
    </div>
  );
}

export default Layout;
