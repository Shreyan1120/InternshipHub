export function formatDeadline(dateStr) {
  if (!dateStr) return "Open until filled";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getStatusBadgeClass(status) {
  switch ((status || "").toLowerCase()) {
    case "open":
      return "badge badge--open";
    case "closed":
      return "badge badge--closed";
    case "shortlisted":
      return "badge badge--shortlisted";
    case "interview":
      return "badge badge--interview";
    case "accepted":
      return "badge badge--accepted";
    case "rejected":
      return "badge badge--rejected";
    default:
      return "badge badge--applied";
  }
}
