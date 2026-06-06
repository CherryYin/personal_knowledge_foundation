import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import { Layout } from "./components/Layout";

const LoginPage = lazy(() => import("./pages/LoginPage").then((m) => ({ default: m.LoginPage })));
const HomePage = lazy(() => import("./pages/HomePage").then((m) => ({ default: m.HomePage })));
const ChatPage = lazy(() => import("./pages/ChatPage").then((m) => ({ default: m.ChatPage })));
const SearchPage = lazy(() => import("./pages/SearchPage").then((m) => ({ default: m.SearchPage })));
const NotesPage = lazy(() => import("./pages/NotesPage").then((m) => ({ default: m.NotesPage })));
const NoteDetailPage = lazy(() => import("./pages/NoteDetailPage").then((m) => ({ default: m.NoteDetailPage })));
const SourcesPage = lazy(() => import("./pages/SourcesPage").then((m) => ({ default: m.SourcesPage })));
const SourceDetailPage = lazy(() => import("./pages/SourceDetailPage").then((m) => ({ default: m.SourceDetailPage })));
const DigestPage = lazy(() => import("./pages/DigestPage").then((m) => ({ default: m.DigestPage })));
const WikiPage = lazy(() => import("./pages/WikiPage").then((m) => ({ default: m.WikiPage })));
const WikiDetailPage = lazy(() => import("./pages/WikiDetailPage").then((m) => ({ default: m.WikiDetailPage })));
const WikiRulesPage = lazy(() => import("./pages/WikiRulesPage").then((m) => ({ default: m.WikiRulesPage })));
const AgentProfilesPage = lazy(() => import("./pages/AgentProfilesPage").then((m) => ({ default: m.AgentProfilesPage })));
const UserProfilePage = lazy(() => import("./pages/UserProfilePage").then((m) => ({ default: m.UserProfilePage })));
const MemoryTreePage = lazy(() => import("./pages/MemoryTreePage").then((m) => ({ default: m.MemoryTreePage })));
const ReviewPage = lazy(() => import("./pages/ReviewPage").then((m) => ({ default: m.ReviewPage })));
const ReviewSuggestionsPage = lazy(() => import("./pages/ReviewSuggestionsPage").then((m) => ({ default: m.ReviewSuggestionsPage })));
const SettingsPage = lazy(() => import("./pages/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const HandbookPage = lazy(() => import("./pages/HandbookPage").then((m) => ({ default: m.HandbookPage })));
const AdminUsersPage = lazy(() => import("./pages/AdminUsersPage").then((m) => ({ default: m.AdminUsersPage })));

function PageLoader() {
  return <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading...</div>;
}

function LazyPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-muted-foreground">
        Loading...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function LoginGuard() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return <LazyPage><LoginPage /></LazyPage>;
}

function AdminRoute({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-muted-foreground">
        Loading...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginGuard />} />
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<LazyPage><HomePage /></LazyPage>} />
            <Route path="/chat" element={<LazyPage><ChatPage /></LazyPage>} />
            <Route path="/search" element={<LazyPage><SearchPage /></LazyPage>} />
            <Route path="/notes" element={<LazyPage><NotesPage /></LazyPage>} />
            <Route path="/notes/:id" element={<LazyPage><NoteDetailPage /></LazyPage>} />
            <Route path="/sources" element={<LazyPage><SourcesPage /></LazyPage>} />
            <Route path="/sources/:id" element={<LazyPage><SourceDetailPage /></LazyPage>} />
            <Route path="/review" element={<LazyPage><ReviewPage /></LazyPage>} />
            <Route path="/settings" element={<LazyPage><SettingsPage /></LazyPage>} />
            <Route path="/handbook" element={<LazyPage><HandbookPage /></LazyPage>} />
            <Route path="/admin/users" element={<AdminRoute><LazyPage><AdminUsersPage /></LazyPage></AdminRoute>} />
            <Route path="/settings/agents" element={<LazyPage><AgentProfilesPage /></LazyPage>} />
            <Route path="/settings/profile" element={<LazyPage><UserProfilePage /></LazyPage>} />
            <Route path="/profiles" element={<Navigate to="/settings/agents" replace />} />
            <Route path="/profile" element={<Navigate to="/settings/profile" replace />} />
            <Route path="/wiki" element={<LazyPage><WikiPage /></LazyPage>} />
            <Route path="/memory" element={<LazyPage><MemoryTreePage /></LazyPage>} />
            <Route path="/wiki/:id" element={<LazyPage><WikiDetailPage /></LazyPage>} />
            <Route path="/review/digest" element={<LazyPage><DigestPage /></LazyPage>} />
            <Route path="/review/suggestions" element={<LazyPage><ReviewSuggestionsPage /></LazyPage>} />
            <Route path="/wiki/rules" element={<LazyPage><WikiRulesPage /></LazyPage>} />
            <Route path="/wiki/digest" element={<Navigate to="/review/digest" replace />} />
            <Route path="/digest" element={<Navigate to="/review/digest" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
