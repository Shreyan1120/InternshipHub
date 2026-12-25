import { supabase } from "./supabase.js";

function sanitizeFileName(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function uploadResumePdf(file, { userId = null } = {}) {
  if (!supabase) throw new Error("Supabase is not configured.");
  if (!file) return { path: "", name: "" };

  const safeName = sanitizeFileName(file.name);
  const folder = userId
    ? `students/${userId}`
    : `guests/${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;
  const filePath = `${folder}/${Date.now()}_${safeName}`;

  const { error } = await supabase.storage
    .from("resumes")
    .upload(filePath, file, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (error) throw error;
  return { path: filePath, name: file.name };
}

export async function getSignedResumeUrl(filePath) {
  if (!supabase || !filePath) return null;
  const { data, error } = await supabase.storage
    .from("resumes")
    .createSignedUrl(filePath, 120);
  if (error) throw error;
  return data?.signedUrl || null;
}
