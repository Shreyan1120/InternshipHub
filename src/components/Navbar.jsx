import { useApp } from "../context/useApp.js";
import { CloseIcon, SearchIcon } from "./Icons.jsx";

export function Navbar({ sticky = false, onQuickSearch }) {
  const {
    route,
    navigate,
    currentUser,
    logout,
    menuOpen,
    setMenuOpen,
  } = useApp();

  const handleSearchClick = () => {
    if (onQuickSearch) {
      onQuickSearch();
    } else {
      navigate("/internships");
    }
  };

  return (
    <>
      <header className={`site-header ${sticky ? "site-header--sticky" : ""}`}>
        <div className="header-inner">
          <div className="header-left">
            <button
              type="button"
              className="hamburger-btn"
              aria-label="Open navigation menu"
              onClick={() => setMenuOpen(true)}
            >
              <span />
              <span />
              <span />
            </button>
            <button
              type="button"
              className="brand-mark"
              style={{ background: "transparent", border: "none", padding: 0 }}
              onClick={() => navigate("/")}
            >
              <span className="brand-dot" />
              InternShipHub
            </button>
          </div>

          <nav className="header-nav" aria-label="Primary Navigation">
            <button
              type="button"
              className={`nav-link micro-label nav-link--desktop ${route === "/explore" ? "active" : ""}`}
              onClick={() => navigate("/explore")}
            >
              Explore
            </button>
            <button
              type="button"
              className={`nav-link micro-label nav-link--desktop ${route === "/internships" ? "active" : ""}`}
              onClick={() => navigate("/internships")}
            >
              Internships
            </button>
            <button
              type="button"
              className={`nav-link micro-label nav-link--tablet ${route === "/student" ? "active" : ""}`}
              onClick={() => navigate("/student")}
            >
              Student
            </button>
            <button
              type="button"
              className={`nav-link micro-label nav-link--tablet ${route === "/admin" ? "active" : ""}`}
              onClick={() => navigate("/admin")}
            >
              Admin
            </button>
            {currentUser ? (
              <button
                type="button"
                className="nav-link micro-label"
                onClick={logout}
              >
                Logout
              </button>
            ) : (
              <button
                type="button"
                className={`nav-link micro-label ${route === "/login" || route === "/register" ? "active" : ""}`}
                onClick={() => navigate("/login")}
              >
                Login
              </button>
            )}
            <button
              type="button"
              className="icon-circle-btn"
              aria-label="Search internships"
              onClick={handleSearchClick}
            >
              <SearchIcon size={14} />
            </button>
          </nav>
        </div>
      </header>

      {/* Left Editorial Menu Drawer */}
      <div
        className={`drawer-backdrop ${menuOpen ? "open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false);
        }}
      >
        <div className="nav-drawer-panel" role="dialog" aria-modal="true" aria-label="Site Menu">
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: "1.5rem",
                borderBottom: "1px solid var(--grid-line)",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.24em",
                  textTransform: "uppercase",
                  color: "var(--aubergine)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <span className="brand-dot" />
                InternShipHub
              </span>
              <button
                type="button"
                className="icon-circle-btn"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              >
                <CloseIcon size={15} />
              </button>
            </div>

            <nav style={{ marginTop: "2.25rem" }}>
              <button type="button" className="drawer-menu-link" onClick={() => navigate("/")}>
                <span>Home</span>
                <span className="mono-index" style={{ fontSize: "11px", opacity: 0.55 }}>01</span>
              </button>
              <button type="button" className="drawer-menu-link" onClick={() => navigate("/explore")}>
                <span>Explore</span>
                <span className="mono-index" style={{ fontSize: "11px", opacity: 0.55 }}>02</span>
              </button>
              <button type="button" className="drawer-menu-link" onClick={() => navigate("/internships")}>
                <span>Internships</span>
                <span className="mono-index" style={{ fontSize: "11px", opacity: 0.55 }}>03</span>
              </button>
              <button type="button" className="drawer-menu-link" onClick={() => navigate("/student")}>
                <span>Student Hub</span>
                <span className="mono-index" style={{ fontSize: "11px", opacity: 0.55 }}>04</span>
              </button>
              <button type="button" className="drawer-menu-link" onClick={() => navigate("/admin")}>
                <span>Admin Panel</span>
                <span className="mono-index" style={{ fontSize: "11px", opacity: 0.55 }}>05</span>
              </button>
            </nav>

            <div
              style={{
                marginTop: "2.25rem",
                paddingTop: "1.5rem",
                borderTop: "1px solid var(--grid-line)",
              }}
            >
              {currentUser ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <p className="micro-label" style={{ opacity: 0.6 }}>
                    Signed in as {currentUser.role}
                  </p>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: "15px" }}>{currentUser.name}</p>
                  <p style={{ margin: 0, fontSize: "12.5px", opacity: 0.7 }}>{currentUser.email}</p>
                  <div style={{ display: "flex", gap: "0.65rem", marginTop: "0.5rem" }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => navigate(currentUser.role === "admin" ? "/admin" : "/student")}
                    >
                      Dashboard
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={logout}>
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <p className="micro-label" style={{ opacity: 0.6 }}>Account</p>
                  <div style={{ display: "flex", gap: "0.65rem" }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => navigate("/login")}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => navigate("/register")}
                    >
                      Register
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div style={{ paddingTop: "1.5rem", borderTop: "1px solid var(--grid-line)" }}>
            <p className="micro-label" style={{ fontSize: "9.5px", opacity: 0.62 }}>
              Frontend Prototype · Browser Storage
            </p>
            <p style={{ margin: "0.35rem 0 0", fontSize: "12px", opacity: 0.58 }}>
              Ready to connect with Supabase &amp; PostgreSQL in the backend stage.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
