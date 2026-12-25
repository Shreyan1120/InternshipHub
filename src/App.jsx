import { Suspense, lazy } from "react";
import { ApplyModal } from "./components/ApplyModal.jsx";
import { InternshipDrawer } from "./components/InternshipDrawer.jsx";
import { Toast } from "./components/Toast.jsx";
import { useApp } from "./context/useApp.js";
import { HomePage } from "./pages/HomePage.jsx";

const ExplorePage = lazy(() =>
  import("./pages/ExplorePage.jsx").then((m) => ({ default: m.ExplorePage }))
);
const InternshipsPage = lazy(() =>
  import("./pages/InternshipsPage.jsx").then((m) => ({
    default: m.InternshipsPage,
  }))
);
const AuthPage = lazy(() =>
  import("./pages/AuthPage.jsx").then((m) => ({ default: m.AuthPage }))
);
const StudentDashboard = lazy(() =>
  import("./pages/StudentDashboard.jsx").then((m) => ({
    default: m.StudentDashboard,
  }))
);
const AdminDashboard = lazy(() =>
  import("./pages/AdminDashboard.jsx").then((m) => ({
    default: m.AdminDashboard,
  }))
);

function RouteFallback() {
  return (
    <div
      style={{
        minHeight: "100svh",
        background: "var(--ice)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
      }}
    >
      <span className="micro-label" style={{ opacity: 0.65 }}>
        Loading...
      </span>
    </div>
  );
}

function PageRouter() {
  const { route } = useApp();

  if (route === "/explore") {
    return <ExplorePage />;
  }
  if (route === "/internships") {
    return <InternshipsPage />;
  }
  if (route === "/login") {
    return <AuthPage key="login" initialMode="login" />;
  }
  if (route === "/register" || route === "/signup") {
    return <AuthPage key="register" initialMode="register" />;
  }
  if (route === "/student") {
    return <StudentDashboard />;
  }
  if (route === "/admin") {
    return <AdminDashboard />;
  }
  return <HomePage />;
}

export default function App() {
  return (
    <>
      <Suspense fallback={<RouteFallback />}>
        <PageRouter />
      </Suspense>
      <InternshipDrawer />
      <ApplyModal />
      <Toast />
    </>
  );
}
