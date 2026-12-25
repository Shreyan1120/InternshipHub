import { supabase } from "./supabase.js";

export async function fetchSavedInternshipIds(studentId) {
  if (!supabase || !studentId) return [];
  const { data, error } = await supabase
    .from("saved_internships")
    .select("internship_id")
    .eq("student_id", studentId);
  if (error) throw error;
  return (data || []).map((row) => row.internship_id);
}

export async function addSavedInternship(studentId, internshipId) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("saved_internships")
    .insert({ student_id: studentId, internship_id: internshipId });
  if (error && error.code !== "23505") throw error;
}

export async function removeSavedInternship(studentId, internshipId) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("saved_internships")
    .delete()
    .eq("student_id", studentId)
    .eq("internship_id", internshipId);
  if (error) throw error;
}
