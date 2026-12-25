import { supabase } from "./supabase.js";

function formatStipend(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString("en-IN")}/mo`;
}

function mapInternship(row) {
  return {
    id: row.id,
    displayCode: row.display_code,
    title: row.title,
    company: row.company,
    category: row.category,
    mode: row.mode,
    city: row.city,
    stipendValue: row.stipend_value,
    stipend: formatStipend(row.stipend_value),
    duration: row.duration,
    openings: row.openings,
    deadline: row.deadline || "",
    status: row.status,
    skills: Array.isArray(row.skills) ? row.skills : [],
    description: row.description,
    responsibilities: Array.isArray(row.responsibilities) ? row.responsibilities : [],
  };
}

export async function fetchInternships() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("internships")
    .select("*")
    .order("display_code", { ascending: true });
  if (error) throw error;
  return (data || []).map(mapInternship);
}

export async function createInternship(form, nextDisplayCode, userId) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const skillsArr =
    typeof form.skills === "string"
      ? form.skills.split(",").map((s) => s.trim()).filter(Boolean)
      : form.skills || [];

  const { data, error } = await supabase
    .from("internships")
    .insert({
      display_code: nextDisplayCode,
      title: form.title.trim(),
      company: form.company.trim(),
      category: form.category,
      mode: form.mode,
      city: form.mode === "Remote" ? "Remote" : form.city.trim() || "Bengaluru",
      stipend_value: Number(form.stipendValue) || 0,
      duration: form.duration.trim() || "4 Months",
      openings: Number(form.openings) || 1,
      deadline: form.deadline || "2027-03-31",
      status: form.status || "Open",
      skills: skillsArr,
      description: form.description.trim(),
      responsibilities: [
        "Collaborate closely with product and engineering mentors.",
        "Deliver scoped milestones with clear code or design reviews.",
      ],
      created_by: userId || null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapInternship(data);
}

export async function updateInternshipById(id, form) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const skillsArr =
    typeof form.skills === "string"
      ? form.skills.split(",").map((s) => s.trim()).filter(Boolean)
      : form.skills || [];

  const { data, error } = await supabase
    .from("internships")
    .update({
      title: form.title.trim(),
      company: form.company.trim(),
      category: form.category,
      mode: form.mode,
      city: form.mode === "Remote" ? "Remote" : form.city.trim() || "Bengaluru",
      stipend_value: Number(form.stipendValue) || 0,
      duration: form.duration.trim() || "4 Months",
      openings: Number(form.openings) || 1,
      deadline: form.deadline || null,
      status: form.status || "Open",
      skills: skillsArr,
      description: form.description.trim(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return mapInternship(data);
}

export async function toggleInternshipStatusById(id, currentStatus) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const nextStatus = currentStatus === "Open" ? "Closed" : "Open";
  const { data, error } = await supabase
    .from("internships")
    .update({ status: nextStatus })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return mapInternship(data);
}

export async function deleteInternshipById(id) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("internships").delete().eq("id", id);
  if (error) throw error;
}
