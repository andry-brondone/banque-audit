import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import type { ReactNode } from "react";

import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Retraits from "./pages/Retraits";
import Audit from "./pages/Audit";
import Users from "./pages/Users";

// ─── Guards ───────────────────────────────────────────────────────────────────

function RequireAuth({ children }: { children: ReactNode }) {
  const { currentUser, isLoading } = useAuth();
  if (isLoading) return <AppLoader />;
  if (!currentUser) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { currentUser, isLoading } = useAuth();
  if (isLoading) return <AppLoader />;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== "admin") return <Navigate to="/" replace />;
  return <>{children}</>;
}

// ─── Full-screen loader shown during the /auth/me hydration ──────────────────
function AppLoader() {
  return (
    <div className="app-loader">
      <span className="app-loader-spinner" />
    </div>
  );
}

// ─── Authenticated shell ──────────────────────────────────────────────────────
function AuthenticatedShell() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          {/* user routes */}
          <Route path="/clients" element={<Clients />} />
          <Route path="/retraits" element={<Retraits />} />
          {/* admin-only routes */}
          <Route
            path="/audit"
            element={
              <RequireAdmin>
                <Audit />
              </RequireAdmin>
            }
          />
          <Route
            path="/users"
            element={
              <RequireAdmin>
                <Users />
              </RequireAdmin>
            }
          />
          {/* catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
function AppRoutes() {
  const { currentUser, isLoading } = useAuth();

  if (isLoading) return <AppLoader />;

  return (
    <Routes>
      <Route
        path="/login"
        element={currentUser ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/*"
        element={
          <RequireAuth>
            <AuthenticatedShell />
          </RequireAuth>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
