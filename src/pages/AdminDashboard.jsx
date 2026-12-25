import { useMemo, useState } from "react";
import { EditorialGrid } from "../components/EditorialGrid.jsx";
import { Footer } from "../components/Footer.jsx";
import { ArrowRightIcon, CloseIcon } from "../components/Icons.jsx";
import { Navbar } from "../components/Navbar.jsx";
import { useApp } from "../context/useApp.js";
import {
  APPLICATION_STATUSES,
  CATEGORIES,
  WORK_MODES,
} from "../data/seedData.js";
import { getSignedResumeUrl } from "../services/storageService.js";
import { formatDeadline, getStatusBadgeClass } from "../utils/formatters.js";

const EMPTY_FORM = {
  title: "",
  company: "",
  category: "Engineering",
  mode: "Remote",
  city: "Remote",
  stipendValue: "25000",
  duration: "4 Months",
  openings: "2",
  deadline: "2027-03-15",
  status: "Open",
  skills: "React, CSS, Git",
  description: "",
};

export function AdminDashboard() {
  const {
    currentUser,
    internships,
    applications,
    users,
    addInternship,
    updateInternship,
    toggleInternshipStatus,
    deleteInternship,
    updateApplicationStatus,
    showToast,
    navigate,
  } = useApp();

  const [tab, setTab] = useState("internships");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const students = useMemo(
    () => users.filter((u) => u.role === "student"),
    [users]
  );

  const openListings = useMemo(
    () => internships.filter((r) => r.status === "Open").length,
    [internships]
  );

  const shortlistedTotal = useMemo(
    () =>
      applications.filter(
        (a) => a.status === "Shortlisted" || a.status === "Interview" || a.status === "Accepted"
      ).length,
    [applications]
  );

  const filteredApplications = useMemo(() => {
    return applications.filter((a) => {
      const matchStatus = statusFilter === "all" || a.status === statusFilter;
      const matchType =
        typeFilter === "all" || a.applicantType === typeFilter;
      return matchStatus && matchType;
    });
  }, [applications, statusFilter, typeFilter]);

  const handleViewResume = async (resumePath) => {
    try {
      const url = await getSignedResumeUrl(resumePath);
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        showToast("No PDF file uploaded for this application");
      }
    } catch (err) {
      showToast(err.message || "Could not open resume");
    }
  };

  const startCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const startEdit = (role) => {
    setEditingId(role.id);
    setForm({
      title: role.title,
      company: role.company,
      category: role.category,
      mode: role.mode,
      city: role.city,
      stipendValue: String(role.stipendValue),
      duration: role.duration,
      openings: String(role.openings),
      deadline: role.deadline,
      status: role.status,
      skills: role.skills.join(", "),
      description: role.description,
    });
    setFormOpen(true);
  };

  const handleSaveRole = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.company.trim() || !form.description.trim()) {
      return;
    }
    if (editingId) {
      updateInternship(editingId, form);
    } else {
      addInternship(form);
    }
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="page-shell">
        <Navbar sticky />
        <EditorialGrid subtle />
        <div className="section-inner" style={{ maxWidth: "680px", paddingTop: "5rem", paddingBottom: "6rem" }}>
          <p className="micro-label" style={{ margin: 0 }}>
            <span className="brand-dot" style={{ display: "inline-block", marginRight: "0.5rem" }} />
            Admin Dashboard
          </p>
          <h1 className="page-hero-title" style={{ marginTop: "0.75rem" }}>
            Admin access required.
          </h1>
          <p style={{ margin: "1rem 0 0", fontSize: "14.5px", lineHeight: 1.65, color: "rgba(58, 15, 52, 0.78)" }}>
            Sign in with an administrator account to publish internships, update listing statuses, and review incoming student applications.
          </p>
          <div style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate("/login")}>
              Go to Login <ArrowRightIcon size={14} />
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
              Admin Command &nbsp;/&nbsp; InternShipHub HQ
            </p>
            <h1 className="page-hero-title">Manage the pipeline.</h1>
          </div>
          <button type="button" className="btn btn-primary" onClick={startCreate}>
            + Post New Internship
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="kpi-strip" style={{ position: "relative", zIndex: 10 }}>
        <div className="kpi-cell">
          <div className="kpi-value mono-index">{String(openListings).padStart(2, "0")}</div>
          <p className="kpi-label">Open Listings</p>
        </div>
        <div className="kpi-cell">
          <div className="kpi-value mono-index">{String(applications.length).padStart(2, "0")}</div>
          <p className="kpi-label">Total Applications</p>
        </div>
        <div className="kpi-cell">
          <div className="kpi-value mono-index">{String(shortlistedTotal).padStart(2, "0")}</div>
          <p className="kpi-label">Shortlisted / Active</p>
        </div>
        <div className="kpi-cell">
          <div className="kpi-value mono-index">{String(students.length).padStart(2, "0")}</div>
          <p className="kpi-label">Registered Students</p>
        </div>
      </div>

      <section className="section-inner" style={{ paddingTop: "1.5rem" }}>
        <div className="tab-strip" role="tablist">
          <button
            type="button"
            className={`tab-btn ${tab === "internships" ? "active" : ""}`}
            onClick={() => setTab("internships")}
          >
            Internships ({internships.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "applications" ? "active" : ""}`}
            onClick={() => setTab("applications")}
          >
            Applications ({applications.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "students" ? "active" : ""}`}
            onClick={() => setTab("students")}
          >
            Students ({students.length})
          </button>
        </div>

        {/* Tab 1: Manage Internships */}
        {tab === "internships" && (
          <div style={{ marginTop: "1.5rem" }} className="data-table-wrap">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>ID / Role</th>
                  <th>Discipline</th>
                  <th>Mode / City</th>
                  <th>Stipend</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {internships.map((role) => (
                  <tr key={role.id}>
                    <td>
                      <strong style={{ display: "block" }}>
                        <span className="mono-index" style={{ color: "var(--marigold)", marginRight: "0.45rem" }}>
                          {role.id}
                        </span>
                        {role.title}
                      </strong>
                      <span style={{ fontSize: "12px", color: "rgba(58, 15, 52, 0.65)" }}>
                        {role.company} · {role.openings} opening(s)
                      </span>
                    </td>
                    <td>{role.category}</td>
                    <td>{role.mode === "Remote" ? "Remote" : `${role.mode} · ${role.city}`}</td>
                    <td className="mono-index" style={{ fontWeight: 600 }}>{role.stipend}</td>
                    <td className="mono-index" style={{ fontSize: "12px" }}>{formatDeadline(role.deadline)}</td>
                    <td>
                      <span className={getStatusBadgeClass(role.status)}>{role.status}</span>
                    </td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      <div style={{ display: "inline-flex", gap: "0.45rem" }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(role)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => toggleInternshipStatus(role.id)}
                        >
                          {role.status === "Open" ? "Close" : "Reopen"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => deleteInternship(role.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Review Applications */}
        {tab === "applications" && (
          <div style={{ marginTop: "1.5rem" }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem 1.25rem", marginBottom: "0.85rem" }}>
              <span className="micro-label" style={{ fontSize: "9.5px", opacity: 0.6 }}>Applicant Type:</span>
              {[
                { key: "all", label: "All" },
                { key: "student", label: "Registered Students" },
                { key: "guest", label: "Guest Applicants" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`quick-chip ${typeFilter === t.key ? "active" : ""}`}
                  onClick={() => setTypeFilter(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem 1.25rem", marginBottom: "1.25rem" }}>
              <span className="micro-label" style={{ fontSize: "9.5px", opacity: 0.6 }}>Filter Status:</span>
              {["all", ...APPLICATION_STATUSES].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`quick-chip ${statusFilter === st ? "active" : ""}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === "all" ? "All" : st}
                </button>
              ))}
            </div>

            {filteredApplications.length === 0 ? (
              <div className="empty-block">
                <p style={{ margin: 0, fontSize: "1.35rem", fontWeight: 700 }}>
                  No applications in this status.
                </p>
              </div>
            ) : (
              <div className="data-table-wrap">
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Role Applied</th>
                      <th>Cover Note &amp; Links</th>
                      <th>Applied</th>
                      <th>Update Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.map((app) => {
                      const role = internships.find((r) => r.id === app.internshipId);
                      return (
                        <tr key={app.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                              <strong>{app.studentName}</strong>
                              <span className="skill-chip" style={{ fontSize: "8.5px", padding: "0.14rem 0.42rem" }}>
                                {app.applicantType === "guest" ? "Guest" : "Registered"}
                              </span>
                            </div>
                            <span style={{ display: "block", fontSize: "12px", opacity: 0.7 }}>{app.studentEmail}</span>
                            <span style={{ display: "block", fontSize: "11.5px", opacity: 0.6 }}>
                              {app.college} · {app.graduationYear}
                            </span>
                          </td>
                          <td>
                            <strong style={{ display: "block" }}>{role ? role.title : `Role #${app.internshipId}`}</strong>
                            <span style={{ fontSize: "12px", opacity: 0.68 }}>{role?.company || "Removed"}</span>
                          </td>
                          <td style={{ maxWidth: "340px" }}>
                            <p style={{ margin: 0, fontSize: "12.5px", lineHeight: 1.5, color: "rgba(58, 15, 52, 0.84)" }}>
                              {app.coverNote}
                            </p>
                            <div style={{ marginTop: "0.4rem", display: "flex", flexWrap: "wrap", gap: "0.75rem", fontSize: "11px" }}>
                              <span>Resume: <strong>{app.resumeName || "Not provided"}</strong></span>
                              {app.resumePath && (
                                <button
                                  type="button"
                                  onClick={() => handleViewResume(app.resumePath)}
                                  style={{ background: "transparent", border: "none", padding: 0, textDecoration: "underline", color: "var(--aubergine)", cursor: "pointer", fontSize: "11px", fontWeight: 600 }}
                                >
                                  Open PDF ↗
                                </button>
                              )}
                              {app.portfolioUrl && (
                                <a
                                  href={app.portfolioUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{ textDecoration: "underline", color: "var(--aubergine)" }}
                                >
                                  Portfolio ↗
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="mono-index" style={{ fontSize: "12px", whiteSpace: "nowrap" }}>
                            {formatDeadline(app.appliedAt)}
                          </td>
                          <td>
                            <select
                              className="field-select"
                              style={{ minWidth: "140px", padding: "0.45rem 0.6rem", fontSize: "12.5px" }}
                              value={app.status}
                              onChange={(e) => updateApplicationStatus(app.id, e.target.value, app.applicantType)}
                            >
                              {APPLICATION_STATUSES.map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                            <div style={{ marginTop: "0.4rem" }}>
                              <span className={getStatusBadgeClass(app.status)}>{app.status}</span>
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

        {/* Tab 3: Registered Students */}
        {tab === "students" && (
          <div style={{ marginTop: "1.5rem" }} className="data-table-wrap">
            <table className="editorial-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>College &amp; Year</th>
                  <th>Skills</th>
                  <th>Applications</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const count = applications.filter(
                    (a) =>
                      a.studentId === student.id ||
                      a.studentEmail.toLowerCase() === student.email.toLowerCase()
                  ).length;
                  return (
                    <tr key={student.id}>
                      <td>
                        <strong style={{ display: "block" }}>{student.name}</strong>
                        <span style={{ fontSize: "12px", opacity: 0.68 }}>{student.email}</span>
                      </td>
                      <td>{student.college || "—"} · {student.graduationYear || "—"}</td>
                      <td>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                          {(student.skills || []).slice(0, 4).map((sk) => (
                            <span key={sk} className="skill-chip" style={{ fontSize: "9px" }}>{sk}</span>
                          ))}
                        </div>
                      </td>
                      <td className="mono-index" style={{ fontWeight: 700 }}>{count}</td>
                      <td className="mono-index" style={{ fontSize: "12px" }}>{formatDeadline(student.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create / Edit Internship Modal */}
      <div
        className={`drawer-backdrop drawer-backdrop--center ${formOpen ? "open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setFormOpen(false);
        }}
      >
        <div className="modal-panel" role="dialog" aria-modal="true" aria-label="Internship Form">
          <div
            style={{
              padding: "1.35rem 1.75rem",
              borderBottom: "1px solid var(--grid-line)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <p className="micro-label" style={{ margin: 0, fontSize: "9.5px", opacity: 0.65 }}>Admin Editor</p>
              <h2 style={{ margin: "0.25rem 0 0", fontSize: "1.45rem", fontWeight: 700, letterSpacing: "-0.03em" }}>
                {editingId ? `Edit Internship #${editingId}` : "Post New Internship"}
              </h2>
            </div>
            <button type="button" className="icon-circle-btn" onClick={() => setFormOpen(false)}>
              <CloseIcon size={15} />
            </button>
          </div>

          <form onSubmit={handleSaveRole} style={{ padding: "1.5rem 1.75rem", display: "flex", flexDirection: "column", gap: "0.95rem" }}>
            <div className="form-grid-2">
              <label className="field-group">
                <span className="field-label">Role Title *</span>
                <input
                  className="field-input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. React Native Intern"
                  required
                />
              </label>
              <label className="field-group">
                <span className="field-label">Company Name *</span>
                <input
                  className="field-input"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="e.g. Aster Labs"
                  required
                />
              </label>
            </div>

            <div className="form-grid-2">
              <label className="field-group">
                <span className="field-label">Discipline</span>
                <select className="field-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="field-group">
                <span className="field-label">Work Mode</span>
                <select className="field-select" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
                  {WORK_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </label>
            </div>

            <div className="form-grid-2">
              <label className="field-group">
                <span className="field-label">City</span>
                <input
                  className="field-input"
                  value={form.mode === "Remote" ? "Remote" : form.city}
                  disabled={form.mode === "Remote"}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Bengaluru"
                />
              </label>
              <label className="field-group">
                <span className="field-label">Monthly Stipend (₹)</span>
                <input
                  className="field-input"
                  type="number"
                  min="0"
                  step="1000"
                  value={form.stipendValue}
                  onChange={(e) => setForm({ ...form, stipendValue: e.target.value })}
                  required
                />
              </label>
            </div>

            <div className="form-grid-2">
              <label className="field-group">
                <span className="field-label">Duration</span>
                <input
                  className="field-input"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  placeholder="6 Months"
                />
              </label>
              <label className="field-group">
                <span className="field-label">Deadline</span>
                <input
                  className="field-input"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                />
              </label>
            </div>

            <div className="form-grid-2">
              <label className="field-group">
                <span className="field-label">Openings</span>
                <input
                  className="field-input"
                  type="number"
                  min="1"
                  value={form.openings}
                  onChange={(e) => setForm({ ...form, openings: e.target.value })}
                />
              </label>
              <label className="field-group">
                <span className="field-label">Status</span>
                <select className="field-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </select>
              </label>
            </div>

            <label className="field-group">
              <span className="field-label">Skills (comma-separated)</span>
              <input
                className="field-input"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="React, TypeScript, SQL"
              />
            </label>

            <label className="field-group">
              <span className="field-label">Role Description *</span>
              <textarea
                className="field-textarea"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe what the intern will build and learn..."
                required
              />
            </label>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.7rem", paddingTop: "0.5rem", borderTop: "1px solid var(--grid-line)" }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setFormOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                {editingId ? "Save Updates" : "Publish Internship"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}
