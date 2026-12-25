import { useMemo, useState } from "react";
import { EditorialGrid } from "../components/EditorialGrid.jsx";
import { Footer } from "../components/Footer.jsx";
import { ArrowRightIcon, BookmarkIcon } from "../components/Icons.jsx";
import { Navbar } from "../components/Navbar.jsx";
import { useApp } from "../context/useApp.js";
import { CATEGORIES, LOCATIONS, WORK_MODES } from "../data/seedData.js";
import { formatDeadline, getStatusBadgeClass } from "../utils/formatters.js";

export function InternshipsPage() {
  const {
    internships,
    savedIds,
    toggleSave,
    openRoleDrawer,
    openApplyModal,
    searchSeed,
    setSearchSeed,
  } = useApp();

  const [keyword, setKeyword] = useState(() => searchSeed.keyword || "");
  const [location, setLocation] = useState(() => searchSeed.location || "all");
  const [category, setCategory] = useState(() => searchSeed.category || "all");
  const [mode, setMode] = useState("all");
  const [minStipend, setMinStipend] = useState("0");
  const [sortBy, setSortBy] = useState("default");

  const filteredRoles = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const list = internships.filter((role) => {
      const matchQ =
        !q ||
        role.title.toLowerCase().includes(q) ||
        role.company.toLowerCase().includes(q) ||
        role.category.toLowerCase().includes(q) ||
        role.city.toLowerCase().includes(q) ||
        role.skills.some((s) => s.toLowerCase().includes(q));
      const matchLoc =
        location === "all" || role.city === location || role.mode === location;
      const matchCat = category === "all" || role.category === category;
      const matchMode = mode === "all" || role.mode === mode;
      const matchStipend = role.stipendValue >= Number(minStipend);
      return matchQ && matchLoc && matchCat && matchMode && matchStipend;
    });

    if (sortBy === "stipend-desc") {
      return [...list].sort((a, b) => b.stipendValue - a.stipendValue);
    }
    if (sortBy === "deadline-asc") {
      return [...list].sort((a, b) => a.deadline.localeCompare(b.deadline));
    }
    if (sortBy === "open-first") {
      return [...list].sort((a, b) => (a.status === "Open" ? -1 : 1) - (b.status === "Open" ? -1 : 1));
    }
    return list;
  }, [internships, keyword, location, category, mode, minStipend, sortBy]);

  const hasFilters =
    Boolean(keyword.trim()) ||
    location !== "all" ||
    category !== "all" ||
    mode !== "all" ||
    minStipend !== "0" ||
    sortBy !== "default";

  const resetAll = () => {
    setKeyword("");
    setLocation("all");
    setCategory("all");
    setMode("all");
    setMinStipend("0");
    setSortBy("default");
    setSearchSeed({ keyword: "", location: "all", category: "all" });
  };

  return (
    <div className="page-shell">
      <Navbar sticky />
      <EditorialGrid subtle />

      <div className="page-hero-band" style={{ position: "relative", zIndex: 10 }}>
        <p className="micro-label" style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
          <span className="brand-dot" />
          Internships Directory &nbsp;/&nbsp; {filteredRoles.length} Matching
        </p>
        <h1 className="page-hero-title">Find your next chapter.</h1>
        <p style={{ margin: "0.85rem 0 0", maxWidth: "540px", fontSize: "14px", lineHeight: 1.6, color: "rgba(58, 15, 52, 0.74)" }}>
          Search by skill, filter by work mode or stipend, save roles for later, and apply directly with zero clutter.
        </p>
      </div>

      {/* Multi-Control Editorial Filter Bar */}
      <div className="filter-bar">
        <label className="field-group">
          <span className="field-label">Search Role, Company, or Skill</span>
          <input
            className="field-input"
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. React, Figma, Python..."
          />
        </label>

        <label className="field-group">
          <span className="field-label">Location</span>
          <select className="field-select" value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="all">All Locations</option>
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </label>

        <label className="field-group">
          <span className="field-label">Discipline</span>
          <select className="field-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All Disciplines</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </label>

        <label className="field-group">
          <span className="field-label">Work Mode</span>
          <select className="field-select" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="all">Any Mode</option>
            {WORK_MODES.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>

        <label className="field-group">
          <span className="field-label">Min Stipend</span>
          <select className="field-select" value={minStipend} onChange={(e) => setMinStipend(e.target.value)}>
            <option value="0">Any Stipend</option>
            <option value="20000">₹20,000+ / mo</option>
            <option value="25000">₹25,000+ / mo</option>
            <option value="30000">₹30,000+ / mo</option>
          </select>
        </label>

        <label className="field-group">
          <span className="field-label">Sort By</span>
          <select className="field-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="default">Curated Order</option>
            <option value="open-first">Open First</option>
            <option value="stipend-desc">Highest Stipend</option>
            <option value="deadline-asc">Soonest Deadline</option>
          </select>
        </label>
      </div>

      {/* Results Ribbon */}
      <div className="quick-ribbon" style={{ position: "relative", zIndex: 10 }}>
        <span className="mono-index" style={{ fontSize: "11px", color: "rgba(58, 15, 52, 0.72)" }}>
          Showing {String(filteredRoles.length).padStart(2, "0")} of {String(internships.length).padStart(2, "0")} listings
        </span>
        {hasFilters && (
          <button
            type="button"
            className="nav-link micro-label"
            style={{ fontSize: "10px", borderBottom: "1px solid var(--marigold)" }}
            onClick={resetAll}
          >
            Reset All Filters
          </button>
        )}
      </div>

      {/* Listings Table */}
      <section className="section-inner" style={{ paddingTop: "2rem" }}>
        <div className="roles-table-head">
          <div>Role &amp; Company</div>
          <div>Discipline &amp; Status</div>
          <div>Mode / City / Deadline</div>
          <div>Stipend</div>
          <div style={{ textAlign: "right" }}>Actions</div>
        </div>

        {filteredRoles.length === 0 ? (
          <div className="empty-block">
            <p style={{ margin: 0, fontSize: "1.6rem", fontWeight: 700, letterSpacing: "-0.03em" }}>
              No internships match those filters.
            </p>
            <p style={{ margin: "0.5rem 0 0", fontSize: "13.5px", opacity: 0.7 }}>
              Broaden your stipend, work mode, or keyword to see more opportunities.
            </p>
            <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: "1.25rem" }} onClick={resetAll}>
              Clear All Filters
            </button>
          </div>
        ) : (
          filteredRoles.map((role) => {
            const isSaved = savedIds.includes(role.id);
            return (
              <article
                key={role.id}
                className="role-row"
                onClick={() => openRoleDrawer(role.id)}
              >
                <div className="role-main">
                  <span className="mono-index role-id">{role.id}</span>
                  <div>
                    <h2 className="role-title">{role.title}</h2>
                    <p className="role-meta">
                      {role.company} &nbsp;·&nbsp; {role.duration} &nbsp;·&nbsp; {role.skills.slice(0, 3).join(", ")}
                    </p>
                  </div>
                </div>

                <div className="role-col-indent" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
                  <span className="micro-label" style={{ fontSize: "10px" }}>{role.category}</span>
                  <span className={getStatusBadgeClass(role.status)}>{role.status}</span>
                </div>

                <div className="role-col-indent">
                  <span className="role-mode" style={{ display: "flex" }}>
                    <span className={`mode-dot ${role.mode === "Remote" ? "mode-dot--remote" : ""}`} />
                    {role.mode === "Remote" ? "Remote" : `${role.mode} — ${role.city}`}
                  </span>
                  <span className="mono-index" style={{ display: "block", fontSize: "10.5px", opacity: 0.6, marginTop: "0.2rem" }}>
                    Due {formatDeadline(role.deadline)}
                  </span>
                </div>

                <div className="role-col-indent mono-index role-stipend">
                  {role.stipend}
                </div>

                <div
                  className="role-col-indent role-action"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="icon-circle-btn"
                    aria-label={isSaved ? "Remove bookmark" : "Bookmark role"}
                    onClick={() => toggleSave(role.id)}
                    style={
                      isSaved
                        ? { background: "var(--aubergine)", color: "var(--marigold)", borderColor: "var(--aubergine)" }
                        : undefined
                    }
                  >
                    <BookmarkIcon size={13} filled={isSaved} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={role.status !== "Open"}
                    onClick={() => openApplyModal(role.id)}
                  >
                    {role.status === "Open" ? "Apply" : "Closed"}
                    {role.status === "Open" && <ArrowRightIcon size={12} />}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>

      <Footer />
    </div>
  );
}
