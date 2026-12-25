import { useApp } from "../context/useApp.js";

export function Footer() {
  const { navigate } = useApp();

  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <span className="brand-dot" style={{ width: "8px", height: "8px" }} />
        <button
          type="button"
          onClick={() => navigate("/")}
          style={{
            background: "transparent",
            border: "none",
            padding: 0,
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.26em",
            textTransform: "uppercase",
            color: "var(--aubergine)",
            cursor: "pointer",
          }}
        >
          InternShipHub
        </button>
        <span style={{ fontSize: "11px", color: "rgba(58, 15, 52, 0.48)" }}>
          | &nbsp;Editorial Internship Portal
        </span>
      </div>

      <div className="footer-links">
        <button
          type="button"
          className="nav-link micro-label"
          style={{ fontSize: "10px" }}
          onClick={() => navigate("/explore")}
        >
          Explore
        </button>
        <button
          type="button"
          className="nav-link micro-label"
          style={{ fontSize: "10px" }}
          onClick={() => navigate("/internships")}
        >
          Internships
        </button>
        <button
          type="button"
          className="nav-link micro-label"
          style={{ fontSize: "10px" }}
          onClick={() => navigate("/student")}
        >
          Student Hub
        </button>
        <button
          type="button"
          className="nav-link micro-label"
          style={{ fontSize: "10px" }}
          onClick={() => navigate("/admin")}
        >
          Admin Panel
        </button>
        <button
          type="button"
          className="nav-link micro-label"
          style={{ fontSize: "10px" }}
          onClick={() => navigate("/login")}
        >
          Login
        </button>
      </div>
    </footer>
  );
}
