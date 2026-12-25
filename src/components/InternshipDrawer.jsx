import { useApp } from "../context/useApp.js";
import { formatDeadline, getStatusBadgeClass } from "../utils/formatters.js";
import { ArrowRightIcon, BookmarkIcon, CloseIcon } from "./Icons.jsx";

export function InternshipDrawer() {
  const {
    activeDrawerRole,
    closeRoleDrawer,
    savedIds,
    toggleSave,
    openApplyModal,
    applications,
    currentUser,
  } = useApp();

  const role = activeDrawerRole;
  const isSaved = role ? savedIds.includes(role.id) : false;
  const alreadyApplied = role
    ? applications.some(
        (a) =>
          a.internshipId === role.id &&
          currentUser &&
          (a.studentId === currentUser.id ||
            a.studentEmail.toLowerCase() === currentUser.email.toLowerCase())
      )
    : false;

  return (
    <div
      className={`drawer-backdrop drawer-backdrop--right ${role ? "open" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeRoleDrawer();
      }}
    >
      <div className="drawer-panel" role="dialog" aria-modal="true" aria-label="Internship Details">
        {role && (
          <>
            <div style={{ padding: "1.75rem" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: "1.25rem",
                  borderBottom: "1px solid var(--grid-line)",
                }}
              >
                <span className="mono-index" style={{ fontSize: "11px", letterSpacing: "0.18em", textTransform: "uppercase", opacity: 0.65 }}>
                  Role {role.id} / {role.category}
                </span>
                <button
                  type="button"
                  className="icon-circle-btn"
                  aria-label="Close detail panel"
                  onClick={closeRoleDrawer}
                >
                  <CloseIcon size={15} />
                </button>
              </div>

              <div style={{ paddingTop: "1.75rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flexWrap: "wrap" }}>
                  <span
                    className="micro-label"
                    style={{
                      background: "var(--aubergine)",
                      color: "var(--marigold)",
                      padding: "0.3rem 0.65rem",
                      fontSize: "9.5px",
                    }}
                  >
                    {role.company}
                  </span>
                  <span className={getStatusBadgeClass(role.status)}>{role.status}</span>
                </div>

                <h2
                  style={{
                    margin: "1rem 0 0",
                    fontSize: "clamp(1.8rem, 4vw, 2.35rem)",
                    fontWeight: 700,
                    letterSpacing: "-0.04em",
                    lineHeight: 1.05,
                    color: "var(--aubergine-deep)",
                  }}
                >
                  {role.title}
                </h2>

                <div
                  style={{
                    marginTop: "1.5rem",
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    borderTop: "1px solid var(--grid-line)",
                    borderBottom: "1px solid var(--grid-line)",
                  }}
                >
                  <div style={{ padding: "0.85rem 0.75rem 0.85rem 0", borderRight: "1px solid var(--grid-line)" }}>
                    <span className="field-label" style={{ display: "block", fontSize: "9px", opacity: 0.6 }}>Mode &amp; City</span>
                    <span style={{ display: "block", marginTop: "0.25rem", fontSize: "13px", fontWeight: 700 }}>
                      {role.mode === "Remote" ? "Remote (India)" : `${role.mode} · ${role.city}`}
                    </span>
                  </div>
                  <div style={{ padding: "0.85rem 0 0.85rem 1rem" }}>
                    <span className="field-label" style={{ display: "block", fontSize: "9px", opacity: 0.6 }}>Stipend</span>
                    <span className="mono-index" style={{ display: "block", marginTop: "0.25rem", fontSize: "13px", fontWeight: 700 }}>
                      {role.stipend}
                    </span>
                  </div>
                </div>

                <div style={{ marginTop: "1.5rem" }}>
                  <p className="micro-label" style={{ fontSize: "10px", opacity: 0.58, marginBottom: "0.45rem" }}>
                    About the Role
                  </p>
                  <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.65, color: "rgba(58, 15, 52, 0.85)" }}>
                    {role.description}
                  </p>
                </div>

                {role.responsibilities?.length > 0 && (
                  <div style={{ marginTop: "1.5rem" }}>
                    <p className="micro-label" style={{ fontSize: "10px", opacity: 0.58, marginBottom: "0.5rem" }}>
                      What You Will Do
                    </p>
                    <ul style={{ margin: 0, paddingLeft: "1.1rem", display: "flex", flexDirection: "column", gap: "0.4rem", fontSize: "13.5px", lineHeight: 1.55, color: "rgba(58, 15, 52, 0.84)" }}>
                      {role.responsibilities.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div style={{ marginTop: "1.5rem" }}>
                  <p className="micro-label" style={{ fontSize: "10px", opacity: 0.58, marginBottom: "0.6rem" }}>
                    Required Skills
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                    {role.skills.map((skill) => (
                      <span key={skill} className="skill-chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    marginTop: "1.5rem",
                    paddingTop: "1rem",
                    borderTop: "1px solid var(--grid-line)",
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                    fontSize: "12px",
                    color: "rgba(58, 15, 52, 0.7)",
                  }}
                >
                  <span>Duration: {role.duration} · {role.openings} opening(s)</span>
                  <span>Deadline: {formatDeadline(role.deadline)}</span>
                </div>
              </div>
            </div>

            <div
              style={{
                padding: "1.25rem 1.75rem",
                borderTop: "1px solid var(--grid-line)",
                background: "rgba(214, 217, 219, 0.45)",
                display: "flex",
                gap: "0.75rem",
              }}
            >
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => toggleSave(role.id)}
              >
                <BookmarkIcon size={14} filled={isSaved} />
                {isSaved ? "Saved" : "Save"}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={role.status !== "Open" || alreadyApplied}
                onClick={() => openApplyModal(role.id)}
              >
                {role.status !== "Open"
                  ? "Applications Closed"
                  : alreadyApplied
                    ? "Already Applied"
                    : "Apply Now"}
                {role.status === "Open" && !alreadyApplied && <ArrowRightIcon size={15} />}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
