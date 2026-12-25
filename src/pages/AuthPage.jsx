import { useState } from "react";
import heroFlowerImg from "../assets/editorial-flower.jpg";
import { EditorialGrid } from "../components/EditorialGrid.jsx";
import { ArrowRightIcon } from "../components/Icons.jsx";
import { Navbar } from "../components/Navbar.jsx";
import { useApp } from "../context/useApp.js";

export function AuthPage({ initialMode = "login" }) {
  const { login, registerStudent, navigate, currentUser } = useApp();
  const [mode, setMode] = useState(initialMode);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    college: "",
    graduationYear: "2028",
    skills: "React, JavaScript, CSS",
    password: "",
    confirmPassword: "",
  });

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setNotice("");
    navigate(next === "register" ? "/register" : "/login", { preserveScroll: true });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    const res = await login(loginForm.email, loginForm.password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(res.user?.role === "admin" ? "/admin" : "/student");
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (regForm.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    const res = await registerStudent(regForm);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (res.needsEmailConfirmation) {
      setNotice("Account created! Please check your email inbox to confirm your account before signing in.");
      return;
    }
    navigate("/student");
  };

  return (
    <div style={{ minHeight: "100svh", background: "var(--ice)" }}>
      <Navbar sticky />

      <div className="auth-layout">
        {/* Left Botanical Editorial Panel */}
        <aside className="auth-art-pane">
          <img src={heroFlowerImg} alt="" className="auth-art-flower" aria-hidden="true" />
          <div className="marigold-glow glow-core-hot" aria-hidden="true" />
          <EditorialGrid subtle />

          <div style={{ position: "relative", zIndex: 25 }}>
            <p className="micro-label" style={{ margin: 0 }}>
              <span className="brand-dot" style={{ display: "inline-block", marginRight: "0.5rem" }} />
              Student Access &nbsp;/&nbsp; Issue 01
            </p>
            <h1
              style={{
                margin: "1.25rem 0 0",
                fontSize: "clamp(2.6rem, 5.4vw, 4.6rem)",
                fontWeight: 700,
                letterSpacing: "-0.05em",
                lineHeight: 0.88,
                color: "var(--aubergine-deep)",
              }}
            >
              One profile.<br />Every door<br />open.
            </h1>
          </div>

          <div style={{ position: "relative", zIndex: 25, maxWidth: "320px", marginTop: "2rem" }}>
            <p style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.6, color: "rgba(58, 15, 52, 0.86)", fontWeight: 500 }}>
              Save favorite internships, apply in seconds, and track every shortlist and interview status live.
            </p>
          </div>
        </aside>

        {/* Right Form Panel */}
        <section className="auth-form-pane">
          <div className="auth-form-box">
            {currentUser && (
              <div className="form-success" style={{ marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                <span>Signed in as <strong>{currentUser.name}</strong> ({currentUser.role}).</span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate(currentUser.role === "admin" ? "/admin" : "/student")}
                >
                  Open Dashboard
                </button>
              </div>
            )}

            <div className="tab-strip" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={`tab-btn ${mode === "login" ? "active" : ""}`}
                onClick={() => switchMode("login")}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                className={`tab-btn ${mode === "register" ? "active" : ""}`}
                onClick={() => switchMode("register")}
              >
                Student Registration
              </button>
            </div>

            {mode === "login" ? (
              <form onSubmit={handleLoginSubmit} style={{ marginTop: "1.75rem", display: "flex", flexDirection: "column", gap: "1.1rem" }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: "1.9rem", fontWeight: 700, letterSpacing: "-0.04em", color: "var(--aubergine-deep)" }}>
                    Welcome back.
                  </h2>
                  <p style={{ margin: "0.35rem 0 0", fontSize: "13px", color: "rgba(58, 15, 52, 0.7)" }}>
                    Sign in to access your Student Hub or Admin Panel.
                  </p>
                </div>

                {error && <div className="form-error">{error}</div>}
                {notice && <div className="form-success">{notice}</div>}

                <label className="field-group">
                  <span className="field-label">Email Address</span>
                  <input
                    className="field-input"
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    placeholder="student@internshiphub.in"
                    required
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">Password</span>
                  <input
                    className="field-input"
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="Enter your password"
                    required
                  />
                </label>

                <button type="submit" className="btn btn-primary" style={{ marginTop: "0.35rem" }} disabled={submitting}>
                  {submitting ? "Signing In..." : "Sign In"} <ArrowRightIcon size={15} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} style={{ marginTop: "1.75rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: "1.9rem", fontWeight: 700, letterSpacing: "-0.04em", color: "var(--aubergine-deep)" }}>
                    Create your profile.
                  </h2>
                  <p style={{ margin: "0.35rem 0 0", fontSize: "13px", color: "rgba(58, 15, 52, 0.7)" }}>
                    Register as a student to save roles, apply fast, and track updates.
                  </p>
                </div>

                {error && <div className="form-error">{error}</div>}
                {notice && <div className="form-success">{notice}</div>}

                <label className="field-group">
                  <span className="field-label">Full Name *</span>
                  <input
                    className="field-input"
                    type="text"
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    placeholder="e.g. Riya Verma"
                    required
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">Email Address *</span>
                  <input
                    className="field-input"
                    type="email"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    placeholder="you@college.edu.in"
                    required
                  />
                </label>

                <div className="form-grid-2">
                  <label className="field-group">
                    <span className="field-label">College *</span>
                    <input
                      className="field-input"
                      type="text"
                      value={regForm.college}
                      onChange={(e) => setRegForm({ ...regForm, college: e.target.value })}
                      placeholder="e.g. VIT Vellore"
                      required
                    />
                  </label>
                  <label className="field-group">
                    <span className="field-label">Graduation Year</span>
                    <select
                      className="field-select"
                      value={regForm.graduationYear}
                      onChange={(e) => setRegForm({ ...regForm, graduationYear: e.target.value })}
                    >
                      <option value="2026">2026</option>
                      <option value="2027">2027</option>
                      <option value="2028">2028</option>
                      <option value="2029">2029</option>
                      <option value="2030">2030</option>
                    </select>
                  </label>
                </div>

                <label className="field-group">
                  <span className="field-label">Top Skills (comma-separated)</span>
                  <input
                    className="field-input"
                    type="text"
                    value={regForm.skills}
                    onChange={(e) => setRegForm({ ...regForm, skills: e.target.value })}
                    placeholder="React, Python, Figma, SQL"
                  />
                </label>

                <div className="form-grid-2">
                  <label className="field-group">
                    <span className="field-label">Password *</span>
                    <input
                      className="field-input"
                      type="password"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      placeholder="Min 6 characters"
                      required
                    />
                  </label>
                  <label className="field-group">
                    <span className="field-label">Confirm Password *</span>
                    <input
                      className="field-input"
                      type="password"
                      value={regForm.confirmPassword}
                      onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                      placeholder="Repeat password"
                      required
                    />
                  </label>
                </div>

                <button type="submit" className="btn btn-primary" style={{ marginTop: "0.35rem" }} disabled={submitting}>
                  {submitting ? "Creating Account..." : "Create Student Account"} <ArrowRightIcon size={15} />
                </button>
              </form>
            )}

            <p style={{ marginTop: "1.5rem", fontSize: "11.5px", lineHeight: 1.5, color: "rgba(58, 15, 52, 0.56)" }}>
              Secured with Supabase Authentication &amp; PostgreSQL Row Level Security.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
