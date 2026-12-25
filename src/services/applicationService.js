import { supabase } from "./supabase.js";

function mapStudentApp(row) {
  const profile = row.profiles || {};
  return {
    id: row.id,
    applicantType: "student",
    internshipId: row.internship_id,
    studentId: row.student_id,
    studentName: profile.full_name || "Registered Student",
    studentEmail: profile.email || "",
    college: profile.college || "",
    graduationYear: profile.graduation_year || "",
    portfolioUrl: row.portfolio_url || "",
    resumePath: row.resume_path || "",
    resumeName: row.resume_name || "",
    coverNote: row.cover_note,
    status: row.status,
    appliedAt: row.applied_at ? row.applied_at.slice(0, 10) : "",
  };
}

function mapGuestApp(row) {
  return {
    id: row.id,
    applicantType: "guest",
    internshipId: row.internship_id,
    studentId: null,
    studentName: row.applicant_name,
    studentEmail: row.applicant_email,
    college: row.college,
    graduationYear: row.graduation_year || "",
    portfolioUrl: row.portfolio_url || "",
    resumePath: row.resume_path || "",
    resumeName: row.resume_name || "",
    coverNote: row.cover_note,
    status: row.status,
    appliedAt: row.applied_at ? row.applied_at.slice(0, 10) : "",
  };
}

export async function fetchStudentApplications(studentId) {
  if (!supabase || !studentId) return [];
  const { data, error } = await supabase
    .from("student_applications")
    .select("*, profiles(full_name, email, college, graduation_year)")
    .eq("student_id", studentId)
    .order("applied_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapStudentApp);
}

export async function submitStudentApplication(studentId, payload) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("student_applications")
    .insert({
      internship_id: payload.internshipId,
      student_id: studentId,
      portfolio_url: payload.portfolioUrl?.trim() || "",
      resume_path: payload.resumePath || "",
      resume_name: payload.resumeName || "",
      cover_note: payload.coverNote.trim(),
      status: "Applied",
    })
    .select("*, profiles(full_name, email, college, graduation_year)")
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("You have already applied to this internship.");
    }
    throw error;
  }
  return mapStudentApp(data);
}

export async function withdrawStudentApplication(appId) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("student_applications")
    .delete()
    .eq("id", appId);
  if (error) throw error;
}

export async function submitGuestApplication(payload) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("guest_applications")
    .insert({
      internship_id: payload.internshipId,
      applicant_name: payload.studentName.trim(),
      applicant_email: payload.studentEmail.trim().toLowerCase(),
      college: payload.college.trim(),
      graduation_year: payload.graduationYear || "2028",
      portfolio_url: payload.portfolioUrl?.trim() || "",
      resume_path: payload.resumePath || null,
      resume_name: payload.resumeName || null,
      cover_note: payload.coverNote.trim(),
      status: "Applied",
    });

  if (error) {
    if (error.code === "23505") {
      throw new Error("This email has already applied to this internship.");
    }
    throw error;
  }
  return { ok: true };
}

export async function fetchAllApplicationsForAdmin() {
  if (!supabase) return [];
  const [studentRes, guestRes] = await Promise.all([
    supabase
      .from("student_applications")
      .select("*, profiles(full_name, email, college, graduation_year)")
      .order("applied_at", { ascending: false }),
    supabase
      .from("guest_applications")
      .select("*")
      .order("applied_at", { ascending: false }),
  ]);

  if (studentRes.error) throw studentRes.error;
  if (guestRes.error) throw guestRes.error;

  const combined = [
    ...(studentRes.data || []).map(mapStudentApp),
    ...(guestRes.data || []).map(mapGuestApp),
  ];

  return combined.sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));
}

export async function updateApplicationStatusById(appId, applicantType, status) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const table =
    applicantType === "guest" ? "guest_applications" : "student_applications";
  const { error } = await supabase
    .from(table)
    .update({ status })
    .eq("id", appId);
  if (error) throw error;
}
