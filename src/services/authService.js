import { supabase } from "./supabase.js";

function mapProfile(row) {
  if (!row) return null;
  return {
    id: row.id,
    role: row.role,
    name: row.full_name || "",
    email: row.email,
    college: row.college || "",
    graduationYear: row.graduation_year || "2028",
    skills: Array.isArray(row.skills) ? row.skills : [],
    bio: row.bio || "",
    githubUrl: row.github_url || "",
    linkedinUrl: row.linkedin_url || "",
    resumePath: row.resume_path || "",
    resumeName: row.resume_name || "",
    createdAt: row.created_at ? row.created_at.slice(0, 10) : "",
  };
}

export async function getSessionUser() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error || !data?.session?.user) return null;
  return getProfile(data.session.user.id);
}

export async function getProfile(userId) {
  if (!supabase || !userId) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) return null;
  return mapProfile(data);
}

export async function fetchAllStudents() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []).map(mapProfile);
}

export async function signInWithEmail(email, password) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw error;
  const profile = await getProfile(data.user.id);
  return profile;
}

export async function signUpStudent(payload) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase.auth.signUp({
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
    options: {
      data: {
        full_name: payload.name.trim(),
        college: payload.college.trim(),
        graduation_year: payload.graduationYear || "2028",
        skills: payload.skills || "",
        bio: payload.bio?.trim() || "Aspiring builder exploring impactful internships.",
      },
    },
  });
  if (error) throw error;
  if (!data.user) return { user: null, needsEmailConfirmation: true };

  // Profile is auto-created by the handle_new_user() trigger in PostgreSQL
  const profile = await getProfile(data.user.id);
  return {
    user: profile,
    needsEmailConfirmation: !data.session,
  };
}

export async function signOutUser() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function updateOwnProfile(userId, updates) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const dbPayload = {
    full_name: updates.name,
    college: updates.college,
    graduation_year: updates.graduationYear,
    skills: updates.skills,
    bio: updates.bio,
    github_url: updates.githubUrl,
    linkedin_url: updates.linkedinUrl,
    resume_name: updates.resumeName,
  };
  if (updates.resumePath !== undefined) {
    dbPayload.resume_path = updates.resumePath;
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(dbPayload)
    .eq("id", userId)
    .select("*")
    .single();
  if (error) throw error;
  return mapProfile(data);
}
