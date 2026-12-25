import { useMemo, useRef, useState } from "react";
import heroFlowerImg from "../assets/editorial-flower.jpg";
import { EditorialGrid } from "../components/EditorialGrid.jsx";
import { Footer } from "../components/Footer.jsx";
import { ArrowDownIcon, ArrowRightIcon } from "../components/Icons.jsx";
import { Navbar } from "../components/Navbar.jsx";
import { useApp } from "../context/useApp.js";
import { CATEGORIES, LOCATIONS } from "../data/seedData.js";

const QUICK_FILTERS = ["all", "Remote", "Engineering", "Design", "Data & AI", "Product"];

export function HomePage() {
  const { internships, savedIds, navigate, openRoleDrawer } = useApp();
  const flowerRef = useRef(null);
  const searchInputRef = useRef(null);

  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("all");
  const [category, setCategory] = useState("all");
  const [quickFilter, setQuickFilter] = useState("all");

  const openCount = useMemo(
    () => internships.filter((r) => r.status === "Open").length,
    [internships]
  );

  const filteredRoles = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return internships
      .filter((role) => {
        const matchQ =
          !q ||
          role.title.toLowerCase().includes(q) ||
          role.company.toLowerCase().includes(q) ||
          role.category.toLowerCase().includes(q) ||
          role.skills.some((s) => s.toLowerCase().includes(q));
        const matchLoc =
          location === "all" || role.city === location || role.mode === location;
        const matchCat = category === "all" || role.category === category;
        let matchQuick = true;
        if (quickFilter === "Remote") matchQuick = role.mode === "Remote";
        else if (quickFilter !== "all") matchQuick = role.category === quickFilter;
        return matchQ && matchLoc && matchCat && matchQuick;
      })
      .slice(0, 6);
  }, [internships, keyword, location, category, quickFilter]);

  const hasFilters =
    Boolean(keyword.trim()) ||
    location !== "all" ||
    category !== "all" ||
    quickFilter !== "all";

  const handleHeroMouseMove = (e) => {
    if (window.innerWidth < 1024 || !flowerRef.current) return;
    const x = (e.clientX / window.innerWidth - 0.5) * -10;
    const y = (e.clientY / window.innerHeight - 0.5) * -6;
    flowerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.015)`;
  };

  const handleQuickSearchJump = () => {
    document.getElementById("searchAnchor")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    setTimeout(() => searchInputRef.current?.focus(), 420);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate("/internships", {
      searchSeed: { keyword, location, category },
    });
  };

  const resetFilters = () => {
    setKeyword("");
    setLocation("all");
    setCategory("all");
    setQuickFilter("all");
  };

  return (
    <main>
      {/* =========================================================
          HERO POSTER SECTION — EXACT APPROVED VISUAL BLUEPRINT
      ========================================================== */}
      <section className="hero-poster" onMouseMove={handleHeroMouseMove}>
        <div className="hero-artwork-wrap" aria-hidden="true">
          <div className="hero-flower-frame">
            <img
              ref={flowerRef}
              src={heroFlowerImg}
              alt=""
              className="hero-flower-layer"
            />
            <div className="hero-slice-container">
              <div className="hero-slice s2">
                <img src={heroFlowerImg} alt="" className="hero-slice-img" />
              </div>
              <div className="hero-slice s4">
                <img src={heroFlowerImg} alt="" className="hero-slice-img" />
              </div>
              <div className="hero-slice s6">
                <img src={heroFlowerImg} alt="" className="hero-slice-img" />
              </div>
              <div className="hero-slice s7">
                <img src={heroFlowerImg} alt="" className="hero-slice-img" />
              </div>
              <div className="hero-slice s9">
                <img src={heroFlowerImg} alt="" className="hero-slice-img" />
              </div>
            </div>
            <div className="marigold-glow glow-core" />
            <div className="marigold-glow glow-core-hot" />
            <div className="marigold-glow glow-rim-top" />
            <div className="marigold-glow glow-rim-right" />
            <div className="marigold-glow glow-lower-bloom" />
            <div className="marigold-glow glow-letter-bridge" />
          </div>
          <div className="hero-silver-wash" />
          <div className="ribbed-sheen">
            <span /><span /><span /><span /><span />
            <span /><span /><span /><span /><span />
          </div>
        </div>

        <EditorialGrid />
        <div className="grain-overlay" aria-hidden="true" />

        <Navbar onQuickSearch={handleQuickSearchJump} />

        <div className="hero-stage">
          <div className="hero-top-labels">
            <div className="hero-top-left">
              <p className="micro-label" style={{ margin: 0, lineHeight: 1.45 }}>
                A Brighter<br />Career Path
              </p>
              <span className="hero-top-rule" />
            </div>

            <div className="hero-top-issue">
              <p className="micro-label" style={{ margin: 0, fontSize: "9.5px", opacity: 0.56 }}>
                Issue 01 &nbsp;/&nbsp; 2026 Cohort
              </p>
            </div>

            <div className="hero-top-right">
              <p className="micro-label" style={{ margin: 0, fontSize: "10px", lineHeight: 1.7 }}>
                Students<br />
                Startups<br />
                Mentors<br />
                A Brighter<br />
                Future
              </p>
              <span className="hero-top-rule" />
            </div>
          </div>

          <div className="hero-center-stage">
            <h1 className="hero-headline" aria-label="Your future starts here.">
              <span className="word-line word-line--1 reveal-1">
                <span className="hero-word hero-word-1" data-text="Your">Your</span>
              </span>
              <span className="word-line word-line--2 reveal-2">
                <span className="hero-word hero-word-2" data-text="future">future</span>
              </span>
              <span className="word-line word-line--3 reveal-3">
                <span className="hero-word hero-word-3" data-text="starts">starts</span>
              </span>
              <span className="word-line word-line--4 reveal-4">
                <span className="hero-word hero-word-4" data-text="here.">here.</span>
              </span>
            </h1>

            <div className="hero-support">
              <p>Discover opportunities. Build skills. Shape your career.</p>
              <button
                type="button"
                className="cta-group"
                style={{ marginTop: "1rem" }}
                onClick={() => navigate("/explore")}
              >
                <span className="circle-arrow-btn" aria-hidden="true">
                  <ArrowRightIcon size={16} />
                </span>
                <span className="micro-label" style={{ fontSize: "10px", lineHeight: 1.45, color: "var(--aubergine)" }}>
                  Explore<br />Opportunities
                </span>
              </button>
            </div>

            <div className="hero-index-counter" aria-hidden="true">
              <span className="mono-index" style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.14em" }}>01</span>
              <span className="index-tick" />
              <span className="index-tick" style={{ opacity: 0.55 }} />
              <span className="index-tick" style={{ opacity: 0.45 }} />
              <span className="index-rule" />
            </div>
          </div>

          <div className="hero-bottom-row">
            <div className="tick-stack" aria-hidden="true">
              <span /><span /><span /><span /><span />
            </div>
            <p className="hero-bottom-note micro-label" style={{ margin: 0 }}>
              Curated Internships Across Engineering, Design, Product &amp; AI
            </p>
            <div className="hero-scroll-mark">
              <span className="mono-index" style={{ fontSize: "10px", letterSpacing: "0.16em" }}>SCROLL</span>
              <span className="hero-scroll-ring">
                <ArrowDownIcon size={11} />
              </span>
            </div>
          </div>
        </div>

        {/* Integrated Editorial Hairline Search Strip */}
        <div id="searchAnchor" className="editorial-search-strip">
          <form className="search-strip-grid" onSubmit={handleSearchSubmit}>
            <label className="search-cell search-cell--role">
              <span className="search-cell-label">01 &nbsp;/&nbsp; Role or Skill</span>
              <input
                ref={searchInputRef}
                type="text"
                className="search-field"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="e.g. React, UI/UX Design, Data Science..."
              />
            </label>

            <label className="search-cell search-cell--loc search-cell--select">
              <span className="search-cell-label">02 &nbsp;/&nbsp; Location</span>
              <select
                className="search-field"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                style={{ cursor: "pointer" }}
              >
                <option value="all">All Locations</option>
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </label>

            <label className="search-cell search-cell--cat search-cell--select">
              <span className="search-cell-label">03 &nbsp;/&nbsp; Discipline</span>
              <select
                className="search-field"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ cursor: "pointer" }}
              >
                <option value="all">All Disciplines</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </label>

            <button type="submit" className="search-submit-btn">
              <span>Find Roles</span>
              <ArrowRightIcon size={16} />
            </button>
          </form>
        </div>
      </section>

      {/* Micro-Filter Ribbon */}
      <div className="quick-ribbon">
        <div className="quick-chips-group">
          <span className="micro-label" style={{ fontSize: "9.5px", opacity: 0.52 }}>
            Quick Index:
          </span>
          {QUICK_FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              className={`quick-chip ${quickFilter === item ? "active" : ""}`}
              onClick={() => setQuickFilter(item)}
            >
              {item === "all" ? "All" : item}
            </button>
          ))}
        </div>
        <span className="mono-index" style={{ fontSize: "11px", color: "rgba(58, 15, 52, 0.72)" }}>
          {String(filteredRoles.length).padStart(2, "0")} shown · {String(openCount).padStart(2, "0")} open total
        </span>
      </div>

      {/* Section 02: Curated Opportunities Table */}
      <section id="internships" className="editorial-section">
        <EditorialGrid subtle />
        <div className="section-inner">
          <div className="section-header-row">
            <div>
              <p className="micro-label section-kicker" style={{ margin: "0 0 0.65rem", opacity: 0.7 }}>
                <span className="brand-dot" />
                02 &nbsp;/&nbsp; Curated Opportunities
              </p>
              <h2 className="section-title">
                Open roles worth<br />applying to.
              </h2>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1.25rem" }}>
              {hasFilters && (
                <button
                  type="button"
                  className="nav-link micro-label"
                  style={{ borderBottom: "1px solid var(--grid-line-strong)", fontSize: "10px" }}
                  onClick={resetFilters}
                >
                  Reset Filters
                </button>
              )}
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => navigate("/internships")}
              >
                View All {internships.length} Roles <ArrowRightIcon size={13} />
              </button>
            </div>
          </div>

          <div className="roles-table-head">
            <div>Role &amp; Company</div>
            <div>Discipline</div>
            <div>Mode / City</div>
            <div>Stipend</div>
            <div style={{ textAlign: "right" }}>Action</div>
          </div>

          {filteredRoles.length === 0 ? (
            <div className="empty-block">
              <p style={{ margin: 0, fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.03em" }}>
                No matching roles found.
              </p>
              <p style={{ margin: "0.5rem 0 0", fontSize: "13.5px", opacity: 0.7 }}>
                Try clearing your keyword or switching to another discipline.
              </p>
              <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: "1.25rem" }} onClick={resetFilters}>
                Show Featured Roles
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
                      <h3 className="role-title">{role.title}</h3>
                      <p className="role-meta">
                        {role.company} &nbsp;·&nbsp; <span className="mono-index">{role.duration}</span>
                      </p>
                    </div>
                  </div>
                  <div className="role-col-indent">
                    <span className="micro-label" style={{ fontSize: "10px" }}>{role.category}</span>
                  </div>
                  <div className="role-col-indent">
                    <span className="role-mode">
                      <span className={`mode-dot ${role.mode === "Remote" ? "mode-dot--remote" : ""}`} />
                      {role.mode === "Remote" ? "Remote" : `${role.mode} — ${role.city}`}
                    </span>
                  </div>
                  <div className="role-col-indent mono-index role-stipend">
                    {role.stipend}
                  </div>
                  <div className="role-col-indent role-action">
                    <span
                      className="micro-label"
                      style={{
                        fontSize: "9.5px",
                        color: isSaved ? "var(--marigold)" : "rgba(58, 15, 52, 0.56)",
                      }}
                    >
                      {role.status === "Closed" ? "Closed" : isSaved ? "Saved" : "View"}
                    </span>
                    <ArrowRightIcon size={15} className="row-arrow" />
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Section 03: Deep Aubergine Manifesto Band */}
      <section className="manifesto-band">
        <div className="manifesto-glow-a" aria-hidden="true" />
        <div className="manifesto-glow-b" aria-hidden="true" />
        <div className="section-inner">
          <div className="manifesto-head">
            <div style={{ maxWidth: "660px" }}>
              <p className="micro-label" style={{ color: "var(--marigold)", margin: "0 0 0.8rem" }}>
                03 &nbsp;/&nbsp; The InternShipHub Standard
              </p>
              <h2 className="manifesto-title">
                Fewer noisy boards.<br />More real momentum.
              </h2>
            </div>
            <p style={{ margin: 0, maxWidth: "340px", fontSize: "13.5px", lineHeight: 1.65, color: "rgba(242, 244, 245, 0.78)" }}>
              Built for ambitious students and product-focused teams. Transparent stipends, clear status tracking, and zero clutter.
            </p>
          </div>

          <div className="stats-grid">
            <div className="stat-cell">
              <div className="stat-number">{internships.length}<span>+</span></div>
              <p className="stat-label">Curated Listings</p>
            </div>
            <div className="stat-cell">
              <div className="stat-number">380<span>+</span></div>
              <p className="stat-label">Target Startups</p>
            </div>
            <div className="stat-cell">
              <div className="stat-number">₹28K</div>
              <p className="stat-label">Avg. Monthly Stipend</p>
            </div>
            <div className="stat-cell">
              <div className="stat-number">72<span>h</span></div>
              <p className="stat-label">Avg. First Response</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 04: Dual Editorial Tracks */}
      <section className="tracks-section">
        <div className="track-pane">
          <div>
            <p className="micro-label" style={{ opacity: 0.6, margin: "0 0 0.75rem" }}>
              04A &nbsp;/&nbsp; For Students
            </p>
            <h3 className="track-title">
              Apply once with clarity.<br />Track every step live.
            </h3>
            <ul className="track-list">
              <li>
                <span className="mono-index" style={{ fontSize: "11px", color: "var(--marigold)", fontWeight: 700 }}>01</span>
                <span>Create a student profile with your skills, college, and PDF resume label.</span>
              </li>
              <li>
                <span className="mono-index" style={{ fontSize: "11px", color: "var(--marigold)", fontWeight: 700 }}>02</span>
                <span>Search and filter roles instantly by location, discipline, stipend, and mode.</span>
              </li>
              <li>
                <span className="mono-index" style={{ fontSize: "11px", color: "var(--marigold)", fontWeight: 700 }}>03</span>
                <span>Monitor applications in real time from Applied to Shortlisted and Accepted.</span>
              </li>
            </ul>
          </div>
          <button type="button" className="cta-group" onClick={() => navigate("/student")}>
            <span className="circle-arrow-btn" aria-hidden="true">
              <ArrowRightIcon size={16} />
            </span>
            <span className="micro-label">Open Student Dashboard</span>
          </button>
        </div>

        <div className="track-pane track-pane--alt">
          <div>
            <p className="micro-label" style={{ opacity: 0.6, margin: "0 0 0.75rem" }}>
              04B &nbsp;/&nbsp; For Admins &amp; Teams
            </p>
            <h3 className="track-title">
              Manage listings and review<br />candidates in one workspace.
            </h3>
            <ul className="track-list">
              <li>
                <span className="mono-index" style={{ fontSize: "11px", color: "var(--aubergine)", fontWeight: 700 }}>01</span>
                <span>Publish, edit, close, or delete internships with instant storefront updates.</span>
              </li>
              <li>
                <span className="mono-index" style={{ fontSize: "11px", color: "var(--aubergine)", fontWeight: 700 }}>02</span>
                <span>Inspect student cover notes, college profiles, and portfolio links cleanly.</span>
              </li>
              <li>
                <span className="mono-index" style={{ fontSize: "11px", color: "var(--aubergine)", fontWeight: 700 }}>03</span>
                <span>Move candidates across hiring stages—students see updates immediately.</span>
              </li>
            </ul>
          </div>
          <button type="button" className="cta-group" onClick={() => navigate("/admin")}>
            <span className="circle-arrow-btn" aria-hidden="true">
              <ArrowRightIcon size={16} />
            </span>
            <span className="micro-label">Open Admin Dashboard</span>
          </button>
        </div>
      </section>

      <Footer />
    </main>
  );
}
