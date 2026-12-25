import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  fetchAllApplicationsForAdmin,
  fetchStudentApplications,
  submitGuestApplication,
  submitStudentApplication,
  updateApplicationStatusById,
  withdrawStudentApplication,
} from "../services/applicationService.js";
import {
  fetchAllStudents,
  getProfile,
  getSessionUser,
  signInWithEmail,
  signOutUser,
  signUpStudent,
  updateOwnProfile,
} from "../services/authService.js";
import {
  createInternship,
  deleteInternshipById,
  fetchInternships,
  toggleInternshipStatusById,
  updateInternshipById,
} from "../services/internshipService.js";
import {
  addSavedInternship,
  fetchSavedInternshipIds,
  removeSavedInternship,
} from "../services/savedService.js";
import { uploadResumePdf } from "../services/storageService.js";
import { isSupabaseConfigured, supabase } from "../services/supabase.js";
import { AppContext } from "./useApp.js";

export function AppProvider({ children }) {
  const [route, setRoute] = useState(() => window.location.pathname || "/");
  const [searchSeed, setSearchSeed] = useState({
    keyword: "",
    location: "all",
    category: "all",
  });

  const [internships, setInternships] = useState([]);
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  // Shared UI overlays
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDrawerRoleId, setActiveDrawerRoleId] = useState(null);
  const [applyModalRoleId, setApplyModalRoleId] = useState(null);
  const [toast, setToast] = useState({ visible: false, message: "" });
  const toastTimerRef = useRef(null);

  // Listen to browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname || "/");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const showToast = useCallback((message) => {
    setToast({ visible: true, message });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2800);
  }, []);

  const loadRoleScopedData = useCallback(async (user) => {
    if (!user) {
      setApplications([]);
      setSavedIds([]);
      setUsers([]);
      return;
    }

    if (user.role === "admin") {
      const [allApps, allStudents] = await Promise.all([
        fetchAllApplicationsForAdmin(),
        fetchAllStudents(),
      ]);
      setApplications(allApps);
      setUsers(allStudents);
      setSavedIds([]);
    } else {
      const [myApps, mySaved] = await Promise.all([
        fetchStudentApplications(user.id),
        fetchSavedInternshipIds(user.id),
      ]);
      setApplications(myApps);
      setSavedIds(mySaved);
      setUsers([user]);
    }
  }, []);

  // Initial load + auth state listener
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) setLoading(false);
        return;
      }
      try {
        const [roles, sessionUser] = await Promise.all([
          fetchInternships(),
          getSessionUser(),
        ]);
        if (!active) return;
        setInternships(roles);
        setCurrentUser(sessionUser);
        await loadRoleScopedData(sessionUser);
      } catch (err) {
        console.error("Bootstrap error:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    bootstrap();

    if (!supabase) return () => { active = false; };

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!active) return;
        if (!session?.user) {
          setCurrentUser(null);
          await loadRoleScopedData(null);
          return;
        }
        const profile = await getProfile(session.user.id);
        if (!active) return;
        setCurrentUser(profile);
        await loadRoleScopedData(profile);
      }
    );

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, [loadRoleScopedData]);

  const navigate = useCallback((path, options = {}) => {
    const nextPath = path.startsWith("/") ? path : `/${path}`;
    if (options.searchSeed) {
      setSearchSeed(options.searchSeed);
    } else if (nextPath === "/internships") {
      setSearchSeed({ keyword: "", location: "all", category: "all" });
    }
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
    }
    setRoute(nextPath);
    setMenuOpen(false);
    setActiveDrawerRoleId(null);
    if (!options.preserveScroll) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  // ---------- Auth actions (Supabase Auth) ----------
  const login = useCallback(
    async (email, password) => {
      try {
        const user = await signInWithEmail(email, password);
        setCurrentUser(user);
        await loadRoleScopedData(user);
        showToast(`Welcome back, ${(user?.name || "Student").split(" ")[0]}`);
        return { ok: true, user };
      } catch (err) {
        return { ok: false, error: err.message || "Invalid email or password." };
      }
    },
    [loadRoleScopedData, showToast]
  );

  const registerStudent = useCallback(
    async (payload) => {
      try {
        const { user, needsEmailConfirmation } = await signUpStudent(payload);
        if (needsEmailConfirmation) {
          showToast("Check your email to confirm your account");
          return {
            ok: true,
            user: null,
            needsEmailConfirmation: true,
          };
        }
        setCurrentUser(user);
        await loadRoleScopedData(user);
        showToast("Student account created");
        return { ok: true, user };
      } catch (err) {
        return { ok: false, error: err.message || "Registration failed." };
      }
    },
    [loadRoleScopedData, showToast]
  );

  const logout = useCallback(async () => {
    try {
      await signOutUser();
      setCurrentUser(null);
      await loadRoleScopedData(null);
      showToast("Signed out");
      navigate("/");
    } catch (err) {
      showToast(err.message || "Sign out failed");
    }
  }, [loadRoleScopedData, navigate, showToast]);

  const updateProfile = useCallback(
    async (updates) => {
      if (!currentUser) return;
      try {
        let resumePath = currentUser.resumePath;
        let resumeName = updates.resumeName ?? currentUser.resumeName;
        if (updates.resumeFile) {
          const uploaded = await uploadResumePdf(updates.resumeFile, {
            userId: currentUser.id,
          });
          resumePath = uploaded.path;
          resumeName = uploaded.name;
        }
        const updated = await updateOwnProfile(currentUser.id, {
          ...updates,
          resumePath,
          resumeName,
        });
        setCurrentUser(updated);
        showToast("Profile updated");
      } catch (err) {
        showToast(err.message || "Could not update profile");
      }
    },
    [currentUser, showToast]
  );

  // ---------- Saved / Bookmark actions (registered students) ----------
  const toggleSave = useCallback(
    async (internshipId) => {
      if (!currentUser || currentUser.role !== "student") {
        showToast("Sign in as a student to save internships");
        return;
      }
      const alreadySaved = savedIds.includes(internshipId);
      try {
        if (alreadySaved) {
          await removeSavedInternship(currentUser.id, internshipId);
          setSavedIds((prev) => prev.filter((id) => id !== internshipId));
          showToast("Removed from saved roles");
        } else {
          await addSavedInternship(currentUser.id, internshipId);
          setSavedIds((prev) => [...prev, internshipId]);
          showToast("Saved role to your dashboard");
        }
      } catch (err) {
        showToast(err.message || "Could not update bookmark");
      }
    },
    [currentUser, savedIds, showToast]
  );

  // ---------- Application actions (Student vs Guest) ----------
  const submitApplication = useCallback(
    async (payload) => {
      try {
        let resumePath = payload.resumePath || "";
        let resumeName = payload.resumeName || "";

        if (payload.resumeFile) {
          const uploaded = await uploadResumePdf(payload.resumeFile, {
            userId: currentUser?.role === "student" ? currentUser.id : null,
          });
          resumePath = uploaded.path;
          resumeName = uploaded.name;
        }

        if (currentUser && currentUser.role === "student") {
          const created = await submitStudentApplication(currentUser.id, {
            ...payload,
            resumePath,
            resumeName: resumeName || currentUser.resumeName || "",
          });
          setApplications((prev) => [created, ...prev]);
          showToast("Application submitted to your Student Hub");
          return { ok: true, isGuest: false, application: created };
        }

        // Guest applicant path -> strictly stored in guest_applications
        await submitGuestApplication({
          ...payload,
          resumePath: resumePath || null,
          resumeName: resumeName || null,
        });
        showToast("Guest application submitted");
        return { ok: true, isGuest: true };
      } catch (err) {
        return {
          ok: false,
          error: err.message || "Could not submit application.",
        };
      }
    },
    [currentUser, showToast]
  );

  const withdrawApplication = useCallback(
    async (appId) => {
      try {
        await withdrawStudentApplication(appId);
        setApplications((prev) => prev.filter((a) => a.id !== appId));
        showToast("Application withdrawn");
      } catch (err) {
        showToast(err.message || "Could not withdraw application");
      }
    },
    [showToast]
  );

  const updateApplicationStatus = useCallback(
    async (appId, status, applicantType = "student") => {
      try {
        await updateApplicationStatusById(appId, applicantType, status);
        setApplications((prev) =>
          prev.map((a) => (a.id === appId ? { ...a, status } : a))
        );
        showToast(`Status updated to ${status}`);
      } catch (err) {
        showToast(err.message || "Could not update status");
      }
    },
    [showToast]
  );

  // ---------- Admin CRUD on internships ----------
  const addInternship = useCallback(
    async (form) => {
      try {
        const nextNum =
          internships.reduce((max, item) => {
            const n = parseInt(item.displayCode || item.id, 10);
            return Number.isNaN(n) ? max : Math.max(max, n);
          }, 0) + 1;
        const nextDisplayCode = String(nextNum).padStart(2, "0");
        const created = await createInternship(
          form,
          nextDisplayCode,
          currentUser?.id
        );
        setInternships((prev) => [created, ...prev]);
        showToast(`Published "${created.title}"`);
        return created;
      } catch (err) {
        showToast(err.message || "Could not publish internship");
        return null;
      }
    },
    [currentUser, internships, showToast]
  );

  const updateInternship = useCallback(
    async (id, form) => {
      try {
        const updated = await updateInternshipById(id, form);
        setInternships((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
        showToast("Internship updated");
      } catch (err) {
        showToast(err.message || "Could not update internship");
      }
    },
    [showToast]
  );

  const toggleInternshipStatus = useCallback(
    async (id) => {
      const target = internships.find((r) => r.id === id);
      if (!target) return;
      try {
        const updated = await toggleInternshipStatusById(id, target.status);
        setInternships((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
        showToast(`Role marked ${updated.status}`);
      } catch (err) {
        showToast(err.message || "Could not update status");
      }
    },
    [internships, showToast]
  );

  const deleteInternship = useCallback(
    async (id) => {
      try {
        await deleteInternshipById(id);
        setInternships((prev) => prev.filter((item) => item.id !== id));
        setSavedIds((prev) => prev.filter((sid) => sid !== id));
        showToast("Internship removed");
      } catch (err) {
        showToast(err.message || "Could not delete internship");
      }
    },
    [showToast]
  );

  const activeDrawerRole = useMemo(
    () => internships.find((r) => r.id === activeDrawerRoleId) || null,
    [internships, activeDrawerRoleId]
  );

  const applyModalRole = useMemo(
    () => internships.find((r) => r.id === applyModalRoleId) || null,
    [internships, applyModalRoleId]
  );

  const value = {
    loading,
    route,
    navigate,
    searchSeed,
    setSearchSeed,
    internships,
    users,
    applications,
    currentUser,
    savedIds,
    menuOpen,
    setMenuOpen,
    activeDrawerRole,
    openRoleDrawer: (id) => setActiveDrawerRoleId(id),
    closeRoleDrawer: () => setActiveDrawerRoleId(null),
    applyModalRole,
    openApplyModal: (id) => {
      setActiveDrawerRoleId(null);
      setApplyModalRoleId(id);
    },
    closeApplyModal: () => setApplyModalRoleId(null),
    toast,
    showToast,
    login,
    registerStudent,
    logout,
    updateProfile,
    toggleSave,
    submitApplication,
    withdrawApplication,
    updateApplicationStatus,
    addInternship,
    updateInternship,
    toggleInternshipStatus,
    deleteInternship,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
