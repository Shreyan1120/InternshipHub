import { useState } from "react";
import { useApp } from "../context/useApp.js";
import { ArrowRightIcon, CloseIcon } from "./Icons.jsx";

function ApplyModalForm({ role, currentUser, submitApplication, closeApplyModal, navigate }) {
  const [form, setForm] = useState(() => ({
    studentName: currentUser?.role === "student" ? currentUser.name : "",
    studentEmail: currentUser?.role === "student" ? currentUser.email : "",
    college: currentUser?.role === "student" ? currentUser.college : "",
    graduationYear: currentUser?.graduationYear || "2028",
    portfolioUrl: currentUser?.githubUrl || currentUser?.linkedinUrl || "",
    resumeName: currentUser?.resumeName || "",
    coverNote: "",
  }));
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please attach a PDF resume file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume file must be under 5 MB.");
      return;
    }
    setError("");
    setResumeFile(file);
    setForm((prev) => ({ ...prev, resumeName: file.name }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.studentName.trim() || !form.studentEmail.trim() || !form.college.trim()) {
      setError("Please fill in your name, email, and college.");
      return;
    }
    if (!form.coverNote.trim() || form.coverNote.trim().length < 20) {
      setError("Please write a brief cover note (at least 20 characters).");
      return;
    }

    setSubmitting(true);
    const result = await submitApplication({
      internshipId: role.id,
      ...form,
      resumeFile,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSubmittedInfo({ isGuest: Boolean(result.isGuest) });
  };

  return (
    <>
      <div
        style={{
          padding: "1.4rem 1.75rem",
          borderBottom: "1px solid var(--grid-line)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "1rem",
          background: "rgba(255, 255, 255, 0.24)",
        }}
      >
        <div>
          <p className="micro-label" style={{ fontSize: "9.5px", color: "rgba(58, 15, 52, 0.65)", margin: 0 }}>
            Application · {role.company}
          </p>
          <h2 style={{ margin: "0.3rem 0 0", fontSize: "1.55rem", fontWeight: 700, letterSpacing: "-0.035em", color: "var(--aubergine-deep)" }}>
            {role.title}
          </h2>
        </div>
        <button
          type="button"
          className="icon-circle-btn"
          aria-label="Close application form"
          onClick={closeApplyModal}
        >
          <CloseIcon size={15} />
        </button>
      </div>

      {submittedInfo ? (
        <div style={{ padding: "2.25rem 1.75rem" }}>
          <div className="form-success">
            <strong>Application sent to {role.company}!</strong>{" "}
            {submittedInfo.isGuest
              ? "Your guest application has been saved in our database for Admin review."
              : "Your application now appears live in both your Student Dashboard and the Admin Review queue."}
          </div>
          <div style={{ marginTop: "1.5rem", display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            {!submittedInfo.isGuest && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  closeApplyModal();
                  navigate("/student");
                }}
              >
                Track in Student Hub <ArrowRightIcon size={14} />
              </button>
            )}
            <button type="button" className="btn btn-outline" onClick={closeApplyModal}>
              Keep Browsing
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ padding: "1.65rem 1.75rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          {error && <div className="form-error">{error}</div>}

          <div className="form-grid-2">
            <label className="field-group">
              <span className="field-label">Full Name *</span>
              <input
                className="field-input"
                type="text"
                value={form.studentName}
                onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                placeholder="Your full name"
                required
              />
            </label>
            <label className="field-group">
              <span className="field-label">Email Address *</span>
              <input
                className="field-input"
                type="email"
                value={form.studentEmail}
                onChange={(e) => setForm({ ...form, studentEmail: e.target.value })}
                placeholder="you@college.edu.in"
                required
              />
            </label>
          </div>

          <div className="form-grid-2">
            <label className="field-group">
              <span className="field-label">College / University *</span>
              <input
                className="field-input"
                type="text"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                placeholder="e.g. NIT Surathkal"
                required
              />
            </label>
            <label className="field-group">
              <span className="field-label">Graduation Year</span>
              <select
                className="field-select"
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
              >
                <option value="2026">2026</option>
                <option value="2027">2027</option>
                <option value="2028">2028</option>
                <option value="2029">2029</option>
                <option value="2030">2030</option>
              </select>
            </label>
          </div>

          <div className="form-grid-2">
            <label className="field-group">
              <span className="field-label">GitHub / Portfolio Link</span>
              <input
                className="field-input"
                type="url"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                placeholder="https://github.com/username"
              />
            </label>
            <label className="field-group">
              <span className="field-label">Resume PDF (Optional for Guests)</span>
              <input
                className="field-input"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                style={{ padding: "0.52rem 0.65rem", fontSize: "12px" }}
              />
              {form.resumeName && (
                <span style={{ fontSize: "11px", color: "rgba(58, 15, 52, 0.72)" }}>
                  Attached: {form.resumeName}
                </span>
              )}
            </label>
          </div>

          <label className="field-group">
            <span className="field-label">Why are you a strong fit? *</span>
            <textarea
              className="field-textarea"
              value={form.coverNote}
              onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
              placeholder="Share a quick project you built, relevant skills, or what excites you about this internship..."
              required
            />
          </label>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", paddingTop: "0.5rem", borderTop: "1px solid var(--grid-line)" }}>
            <span style={{ fontSize: "11.5px", color: "rgba(58, 15, 52, 0.58)" }}>
              {currentUser?.role === "student" ? "Applying as registered student" : "Applying as guest (no account needed)"}
            </span>
            <div style={{ display: "flex", gap: "0.65rem" }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={closeApplyModal}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit"} <ArrowRightIcon size={13} />
              </button>
            </div>
          </div>
        </form>
      )}
    </>
  );
}

export function ApplyModal() {
  const {
    applyModalRole,
    closeApplyModal,
    currentUser,
    submitApplication,
    navigate,
  } = useApp();

  return (
    <div
      className={`drawer-backdrop drawer-backdrop--center ${applyModalRole ? "open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeApplyModal();
      }}
    >
      <div className="modal-panel" role="dialog" aria-modal="true" aria-label="Apply for Internship">
        {applyModalRole && (
          <ApplyModalForm
            key={`${applyModalRole.id}-${currentUser?.id || "guest"}`}
            role={applyModalRole}
            currentUser={currentUser}
            submitApplication={submitApplication}
            closeApplyModal={closeApplyModal}
            navigate={navigate}
          />
        )}
      </div>
    </div>
  );
}
