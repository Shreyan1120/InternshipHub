import { useMemo, useState } from "react";
import { EditorialGrid } from "../components/EditorialGrid.jsx";
import { Footer } from "../components/Footer.jsx";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookmarkIcon,
} from "../components/Icons.jsx";
import { Navbar } from "../components/Navbar.jsx";
import { useApp } from "../context/useApp.js";
import { CATEGORIES, LOCATIONS } from "../data/seedData.js";
import { formatDeadline, getStatusBadgeClass } from "../utils/formatters.js";

export function ExplorePage() {
  const {
    internships,
    savedIds,
    toggleSave,
    applications,
    currentUser,
    openRoleDrawer,
    openApplyModal,
    navigate,
  } = useApp();

  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("all");
  const [category, setCategory] = useState("all");

  const openCount = useMemo(
    () => internships.filter((r) => r.status === "Open").length,
    [internships]
  );

  const filteredRoles = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return internships.filter((role) => {
      const matchQ =
        !q ||
        role.title.toLowerCase().includes(q) ||
        role.company.toLowerCase().includes(q) ||
        role.description.toLowerCase().includes(q) ||
        role.category.toLowerCase().includes(q) ||
        role.city.toLowerCase().includes(q) ||
        role.skills.some((s) => s.toLowerCase().includes(q));
      const matchLoc =
        location === "all" || role.city === location || role.mode === location;
      const matchCat = category === "all" || role.category === category;
      return matchQ && matchLoc && matchCat;
    });
  }, [internships, keyword, location, category]);

  const hasFilters =
    Boolean(keyword.trim()) || location !== "all" || category !== "all";

  const resetFilters = () => {
    setKeyword("");
    setLocation("all");
    setCategory("all");
  };

  return (
    <div className="page-shell">
      <Navbar sticky />
      <EditorialGrid subtle />

      {/* Editorial Header with Back to Home */}
      <div className="page-hero-band" style={{ position: "relative", zIndex: 10 }}>
        <button
          type="button"
          className="explore-back-btn micro-label"
          onClick={() => navigate("/")}
        >
          <ArrowLeftIcon size={14} />
          Back to Home
        </button>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div>
            <p
              className="micro-label"
              style={{
                margin: 0,
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <span className="brand-dot" />
              Explore Internships &nbsp;/&nbsp; {openCount} Open Roles
            </p>
            <h1 className="page-hero-title">Discover your role.</h1>
          </div>

          <p
            style={{
              margin: 0,
              maxWidth: "360px",
              fontSize: "13.5px",
              lineHeight: 1.6,
              color: "rgba(58, 15, 52, 0.74)",
            }}
          >
            Browse curated internships across startups and product teams. Filter by location or category and apply in one click.
          </p>
        </div>
      </div>

      {/* Search + Location + Category Filters */}
      <div className="explore-filter-bar">
        <label className="field-group">
          <span className="field-label">Search Internships</span>
          <input
            className="field-input"
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Role, company, description, or skill..."
          />
        </label>

        <label className="field-group">
          <span className="field-label">Location</span>
          <select
            className="field-select"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            <option value="all">All Locations</option>
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </label>

        <label className="field-group">
          <span className="field-label">Category</span>
          <select
            className="field-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        {hasFilters && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ height: "42px" }}
            onClick={resetFilters}
          >
            Reset
          </button>
        )}
      </div>

      {/* Quick Category Strip */}
      <div className="quick-ribbon" style={{ position: "relative", zIndex: 10 }}>
        <div className="quick-chips-group">
          <span className="micro-label" style={{ fontSize: "9.5px", opacity: 0.55 }}>
            Category:
          </span>
          {["all", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`quick-chip ${category === cat ? "active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat === "all" ? "All" : cat}
            </button>
          ))}
        </div>
        <span className="mono-index" style={{ fontSize: "11px", color: "rgba(58, 15, 52, 0.72)" }}>
          {String(filteredRoles.length).padStart(2, "0")} / {String(internships.length).padStart(2, "0")} roles
        </span>
      </div>

      {/* Internship Cards Grid */}
      <section className="section-inner" style={{ paddingTop: "2rem" }}>
        {filteredRoles.length === 0 ? (
          <div className="empty-block">
            <p style={{ margin: 0, fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.03em" }}>
              No internships match your search.
            </p>
            <p style={{ margin: "0.5rem 0 0", fontSize: "13.5px", opacity: 0.7 }}>
              Try another keyword, location, or category.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: "1.25rem" }}
              onClick={resetFilters}
            >
              Show All Internships
            </button>
          </div>
        ) : (
          <div className="explore-cards-grid">
            {filteredRoles.map((role) => {
              const isSaved = savedIds.includes(role.id);
              const alreadyApplied = applications.some(
                (a) =>
                  a.internshipId === role.id &&
                  currentUser &&
                  (a.studentId === currentUser.id ||
                    a.studentEmail.toLowerCase() === currentUser.email.toLowerCase())
              );

              return (
                <article key={role.id} className="explore-card">
                  <div>
                    <div className="explore-card-top">
                      <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                        <span className="mono-index" style={{ fontSize: "11px", fontWeight: 700, color: "var(--marigold)" }}>
                          {role.id}
                        </span>
                        <span className={getStatusBadgeClass(role.status)}>
                          {role.status}
                        </span>
                      </div>

                      <button
                        type="button"
                        className="icon-circle-btn"
                        aria-label={isSaved ? `Remove bookmark for ${role.title}` : `Save ${role.title}`}
                        onClick={() => toggleSave(role.id)}
                        style={
                          isSaved
                            ? {
                                background: "var(--aubergine)",
                                color: "var(--marigold)",
                                borderColor: "var(--aubergine)",
                              }
                            : undefined
                        }
                      >
                        <BookmarkIcon size={13} filled={isSaved} />
                      </button>
                    </div>

                    <span className="explore-company-tag">{role.company}</span>
                    <h2 className="explore-card-title">{role.title}</h2>
                    <p className="explore-card-desc">{role.description}</p>

                    <div className="explore-card-skills">
                      {role.skills.slice(0, 4).map((skill) => (
                        <span key={skill} className="skill-chip" style={{ fontSize: "9px", padding: "0.2rem 0.5rem" }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="explore-card-meta">
                      <div>
                        <span className="explore-card-meta-label">Location</span>
                        <span>{role.mode === "Remote" ? "Remote" : `${role.mode} · ${role.city}`}</span>
                      </div>
                      <div>
                        <span className="explore-card-meta-label">Stipend</span>
                        <span className="mono-index" style={{ fontWeight: 700 }}>{role.stipend}</span>
                      </div>
                      <div>
                        <span className="explore-card-meta-label">Category</span>
                        <span>{role.category}</span>
                      </div>
                      <div>
                        <span className="explore-card-meta-label">Deadline</span>
                        <span className="mono-index">{formatDeadline(role.deadline)}</span>
                      </div>
                    </div>

                    <div className="explore-card-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => openRoleDrawer(role.id)}
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                        disabled={role.status !== "Open" || alreadyApplied}
                        onClick={() => openApplyModal(role.id)}
                      >
                        {role.status !== "Open"
                          ? "Closed"
                          : alreadyApplied
                            ? "Applied"
                            : "Apply Now"}
                        {role.status === "Open" && !alreadyApplied && <ArrowRightIcon size={12} />}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div style={{ marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--grid-line)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => navigate("/")}
          >
            <ArrowLeftIcon size={13} /> Back to Home
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => navigate("/internships")}
          >
            Switch to Table Directory <ArrowRightIcon size={13} />
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
