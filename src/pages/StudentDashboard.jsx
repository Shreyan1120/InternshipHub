import { useMemo, useState } from "react";
import { EditorialGrid } from "../components/EditorialGrid.jsx";
import { Footer } from "../components/Footer.jsx";
import { ArrowRightIcon, BookmarkIcon } from "../components/Icons.jsx";
import { Navbar } from "../components/Navbar.jsx";
import { useApp } from "../context/useApp.js";
import { formatDeadline, getStatusBadgeClass } from "../utils/formatters.js";

function ProfileEditorForm({ currentUser, updateProfile }) {
  const [profileForm, setProfileForm] = useState(() => ({
    name: currentUser.name || "",
    college: currentUser.college || "",
    graduationYear: currentUser.graduationYear || "2028",
    bio: currentUser.bio || "",
    skills: Array.isArray(currentUser.skills) ? currentUser.skills.join(", ") : "",
    githubUrl: currentUser.githubUrl || "",
    linkedinUrl: currentUser.linkedinUrl || "",
    resumeName: currentUser.resumeName || "",
  }));

  const handleProfileSave = (e) => {
    e.preventDefault();
    updateProfile({
      name: profileForm.name.trim(),
      college: profileForm.college.trim(),
      graduationYear: profileForm.graduationYear,
      bio: profileForm.bio.trim(),
      skills: profileForm.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      githubUrl: profileForm.githubUrl.trim(),
      linkedinUrl: profileForm.linkedinUrl.trim(),
      resumeName: profileForm.resumeName.trim(),
    });
  };

  return (
    <form onSubmit={handleProfileSave} style={{ marginTop: "1.75rem", maxWidth: "700px", display: "flex", flexDirection: "column", gap: "1.1rem" }}>
      <div className="form-grid-2">
        <label className="field-group">
          <span className="field-label">Full Name</span>
          <input
            className="field-input"
            value={profileForm.name}
            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            required
          />
        </label>
        <label className="field-group">
          <span className="field-label">Email (Read Only)</span>
          <input className="field-input" value={currentUser.email} disabled style={{ opacity: 0.65 }} />
        </label>
      </div>

      <div className="form-grid-2">
        <label className="field-group">
          <span className="field-label">College / University</span>
          <input
            className="field-input"
            value={profileForm.college}
            onChange={(e) => setProfileForm({ ...profileForm, college: e.target.value })}
          />
        </label>
        <label className="field-group">
          <span className="field-label">Graduation Year</span>
          <select
            className="field-select"
            value={profileForm.graduationYear}
            onChange={(e) => setProfileForm({ ...profileForm, graduationYear: e.target.value })}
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
        <span className="field-label">Skills (comma-separated)</span>
        <input
          className="field-input"
          value={profileForm.skills}
          onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
          placeholder="React, CSS, Python, SQL"
        />
      </label>

      <label className="field-group">
        <span className="field-label">Short Bio</span>
        <textarea
          className="field-textarea"
          value={profileForm.bio}
          onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
        />
      </label>

      <div className="form-grid-2">
        <label className="field-group">
          <span className="field-label">GitHub URL</span>
          <input
            className="field-input"
            type="url"
            value={profileForm.githubUrl}
            onChange={(e) => setProfileForm({ ...profileForm, githubUrl: e.target.value })}
            placeholder="https://github.com/username"
          />
        </label>
        <label className="field-group">
          <span className="field-label">LinkedIn URL</span>
          <input
            className="field-input"
            type="url"
            value={profileForm.linkedinUrl}
            onChange={(e) => setProfileForm({ ...profileForm, linkedinUrl: e.target.value })}
            placeholder="https://linkedin.com/in/username"
          />
        </label>
      </div>

      <label className="field-group">
        <span className="field-label">Default Resume Filename (PDF)</span>
        <input
          className="field-input"
          type="text"
          value={profileForm.resumeName}
          onChange={(e) => setProfileForm({ ...profileForm, resumeName: e.target.value })}
          placeholder="YourName_Resume_2026.pdf"
        />
      </label>

      <div style={{ paddingTop: "0.5rem" }}>
        <button type="submit" className="btn btn-primary">
          Save Profile Changes
        </button>
      </div>
    </form>
  );
}

export function StudentDashboard() {
  const {
    currentUser,
    internships,
    applications,
    savedIds,
    toggleSave,
    openRoleDrawer,
    openApplyModal,
    withdrawApplication,
    updateProfile,
    navigate,
  } = useApp();

  const [tab, setTab] = useState("applications");

  const myApplications = useMemo(() => {
    if (!currentUser) return [];
    return applications.filter(
      (a) =>
        a.studentId === currentUser.id ||
        a.studentEmail.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [applications, currentUser]);

  const savedRoles = useMemo(
    () => internships.filter((r) => savedIds.includes(r.id)),
    [internships, savedIds]
  );

  const shortlistedCount = myApplications.filter(
    (a) => a.status === "Shortlisted" || a.status === "Accepted"
  ).length;
  const interviewCount = myApplications.filter(
    (a) => a.status === "Interview"
  ).length;

  if (!currentUser || currentUser.role !== "student") {
    return (
      <div className="page-shell">
        <Navbar sticky />
        <EditorialGrid subtle />
        <div className="section-inner" style={{ maxWidth: "660px", paddingTop: "5rem", paddingBottom: "6rem" }}>
          <p className="micro-label" style={{ margin: 0 }}>
            <span className="brand-dot" style={{ display: "inline-block", marginRight: "0.5rem" }} />
            Student Dashboard
          </p>
          <h1 className="page-hero-title" style={{ marginTop: "0.75rem" }}>
            Sign in to track your journey.
          </h1>
          <p style={{ margin: "1rem 0 0", fontSize: "14.5px", lineHeight: 1.65, color: "rgba(58, 15, 52, 0.78)" }}>
            View all submitted applications, manage saved internships, and update your student profile and resume details.
          </p>
          <div style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate("/login")}>
              Student Login <ArrowRightIcon size={14} />
            </button>
            <button type="button" className="btn btn-outline" onClick={() => navigate("/register")}>
              Register Free
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="page-shell">
      <Navbar sticky />
      <EditorialGrid subtle />

      <div className="page-hero-band" style={{ position: "relative", zIndex: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1.5rem" }}>
          <div>
            <p className="micro-label" style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
              <span className="brand-dot" />
              Student Dashboard &nbsp;/&nbsp; {currentUser.college || "Student"}
            </p>
            <h1 className="page-hero-title">Hello, {currentUser.name.split(" ")[0]}.</h1>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate("/internships")}>
            Browse Open Roles <ArrowRightIcon size={13} />
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="kpi-strip" style={{ position: "relative", zIndex: 10 }}>
        <div className="kpi-cell">
          <div className="kpi-value mono-index">{String(myApplications.length).padStart(2, "0")}</div>
          <p className="kpi-label">Applications Sent</p>
        </div>
        <div className="kpi-cell">
          <div className="kpi-value mono-index">{String(shortlistedCount).padStart(2, "0")}</div>
          <p className="kpi-label">Shortlisted / Accepted</p>
        </div>
        <div className="kpi-cell">
          <div className="kpi-value mono-index">{String(interviewCount).padStart(2, "0")}</div>
          <p className="kpi-label">Interviews</p>
        </div>
        <div className="kpi-cell">
          <div className="kpi-value mono-index">{String(savedRoles.length).padStart(2, "0")}</div>
          <p className="kpi-label">Saved Roles</p>
        </div>
      </div>

      <section className="section-inner" style={{ paddingTop: "1.5rem" }}>
        <div className="tab-strip" role="tablist">
          <button
            type="button"
            className={`tab-btn ${tab === "applications" ? "active" : ""}`}
            onClick={() => setTab("applications")}
          >
            My Applications ({myApplications.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "saved" ? "active" : ""}`}
            onClick={() => setTab("saved")}
          >
            Saved Internships ({savedRoles.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "profile" ? "active" : ""}`}
            onClick={() => setTab("profile")}
          >
            Profile &amp; Resume
          </button>
        </div>

        {/* Tab 1: My Applications */}
        {tab === "applications" && (
          <div style={{ marginTop: "1.5rem" }}>
            {myApplications.length === 0 ? (
              <div className="empty-block">
                <p style={{ margin: 0, fontSize: "1.45rem", fontWeight: 700, letterSpacing: "-0.03em" }}>
                  No applications yet.
                </p>
                <p style={{ margin: "0.5rem 0 0", fontSize: "13.5px", opacity: 0.72 }}>
                  Explore open internships and submit your first application.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: "1.25rem" }}
                  onClick={() => navigate("/internships")}
                >
                  Find Internships
                </button>
              </div>
            ) : (
              <div className="data-table-wrap">
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th>Role &amp; Company</th>
                      <th>Applied On</th>
                      <th>Resume</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myApplications.map((app) => {
                      const role = internships.find((r) => r.id === app.internshipId);
                      return (
                        <tr key={app.id}>
                          <td>
                            <strong style={{ display: "block", fontSize: "14.5px" }}>
                              {role ? role.title : `Role #${app.internshipId}`}
                            </strong>
                            <span style={{ fontSize: "12px", color: "rgba(58, 15, 52, 0.68)" }}>
                              {role ? `${role.company} · ${role.stipend}` : "Listing removed"}
                            </span>
                            {app.coverNote && (
                              <p style={{ margin: "0.45rem 0 0", fontSize: "12px", maxWidth: "380px", color: "rgba(58, 15, 52, 0.72)", lineHeight: 1.45 }}>
                                “{app.coverNote}”
                              </p>
                            )}
                          </td>
                          <td className="mono-index" style={{ fontSize: "12px", whiteSpace: "nowrap" }}>
                            {formatDeadline(app.appliedAt)}
                          </td>
                          <td style={{ fontSize: "12px" }}>{app.resumeName || "Resume.pdf"}</td>
                          <td>
                            <span className={getStatusBadgeClass(app.status)}>{app.status}</span>
                          </td>
                          <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                            <div style={{ display: "inline-flex", gap: "0.5rem" }}>
                              {role && (
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => openRoleDrawer(role.id)}
                                >
                                  View
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn btn-danger-outline btn-sm"
                                onClick={() => withdrawApplication(app.id)}
                              >
                                Withdraw
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Saved Internships */}
        {tab === "saved" && (
          <div style={{ marginTop: "1.5rem" }}>
            {savedRoles.length === 0 ? (
              <div className="empty-block">
                <p style={{ margin: 0, fontSize: "1.45rem", fontWeight: 700, letterSpacing: "-0.03em" }}>
                  No saved roles yet.
                </p>
                <p style={{ margin: "0.5rem 0 0", fontSize: "13.5px", opacity: 0.72 }}>
                  Bookmark internships from the directory to compare them here.
                </p>
              </div>
            ) : (
              savedRoles.map((role) => (
                <article
                  key={role.id}
                  className="role-row"
                  onClick={() => openRoleDrawer(role.id)}
                >
                  <div className="role-main">
                    <span className="mono-index role-id">{role.id}</span>
                    <div>
                      <h3 className="role-title">{role.title}</h3>
                      <p className="role-meta">{role.company} · {role.duration}</p>
                    </div>
                  </div>
                  <div className="role-col-indent">
                    <span className={getStatusBadgeClass(role.status)}>{role.status}</span>
                  </div>
                  <div className="role-col-indent">
                    <span className="role-mode">
                      <span className={`mode-dot ${role.mode === "Remote" ? "mode-dot--remote" : ""}`} />
                      {role.city}
                    </span>
                  </div>
                  <div className="role-col-indent mono-index role-stipend">{role.stipend}</div>
                  <div className="role-col-indent role-action" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="icon-circle-btn"
                      aria-label="Remove bookmark"
                      onClick={() => toggleSave(role.id)}
                      style={{ background: "var(--aubergine)", color: "var(--marigold)", borderColor: "var(--aubergine)" }}
                    >
                      <BookmarkIcon size={13} filled />
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={role.status !== "Open"}
                      onClick={() => openApplyModal(role.id)}
                    >
                      Apply
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Profile Editor */}
        {tab === "profile" && (
          <ProfileEditorForm
            key={currentUser.id}
            currentUser={currentUser}
            updateProfile={updateProfile}
          />
        )}
      </section>

      <Footer />
    </div>
  );
}
