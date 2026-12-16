import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import SavedJobs from "./pages/SavedJobs";
import MyApplications from "./pages/MyApplications";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import Candidates from "./pages/Candidates";
import JobFormPage from "./pages/JobFormPage";
import ManageJobs from "./pages/ManageJobs";
import ManageJobDetail from "./pages/ManageJobDetail";
import CandidateFormPage from "./pages/CandidateFormPage";
import CandidateDetail from "./pages/CandidateDetail";
import MyDetails from "./pages/MyDetails";
import Companies from "./pages/Companies";
import CompanyFormPage from "./pages/CompanyFormPage";
import CompanyDetail from "./pages/CompanyDetail";
import Applications from "./pages/Applications";
import CandidateDashboard from "./pages/CandidateDashboard";
import ApplicationDetail from "./pages/ApplicationDetail";
import { homeFor, STAFF as STAFF_ROLES } from "./utils/roles";
import AdminUsers from "./pages/AdminUsers";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

// Logged-in users have no reason to see the login/register screens.
function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="state">Loading…</p>;
  return user ? <Navigate to={homeFor(user.role)} replace /> : children;
}

// /dashboard sends each role to its own dashboard.
function RoleHome() {
  const { user } = useAuth();
  return <Navigate to={homeFor(user.role)} replace />;
}

export default function App() {
  const STAFF = STAFF_ROLES;
  const { pathname } = useLocation();
  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header />
      <main className="main" id="main" tabIndex={-1}>
        <ErrorBoundary resetKey={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/new" element={<ProtectedRoute><JobFormPage /></ProtectedRoute>} />
          <Route path="/jobs/:jobId" element={<JobDetails />} />
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/saved" element={<ProtectedRoute roles={["candidate"]}><SavedJobs /></ProtectedRoute>} />
          <Route path="/my-applications" element={<ProtectedRoute roles={["candidate"]}><MyApplications /></ProtectedRoute>} />
          <Route path="/candidates" element={<ProtectedRoute roles={STAFF}><Candidates /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><RoleHome /></ProtectedRoute>} />
          <Route path="/candidate/dashboard" element={<ProtectedRoute roles={["candidate"]}><CandidateDashboard /></ProtectedRoute>} />
          <Route path="/recruiter/dashboard" element={<ProtectedRoute roles={STAFF}><Dashboard /></ProtectedRoute>} />
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={["admin"]}><Dashboard /></ProtectedRoute>} />
          <Route path="/my-applications/:id" element={<ProtectedRoute roles={["candidate"]}><ApplicationDetail /></ProtectedRoute>} />
          <Route path="/my-details" element={<ProtectedRoute roles={["candidate"]}><MyDetails /></ProtectedRoute>} />
          <Route path="/recruiter/jobs" element={<ProtectedRoute roles={STAFF}><ManageJobs /></ProtectedRoute>} />
          <Route path="/recruiter/jobs/:id" element={<ProtectedRoute roles={STAFF}><ManageJobDetail /></ProtectedRoute>} />
          <Route path="/recruiter/jobs/:id/edit" element={<ProtectedRoute roles={STAFF}><JobFormPage /></ProtectedRoute>} />
          <Route path="/candidates/new" element={<ProtectedRoute roles={STAFF}><CandidateFormPage /></ProtectedRoute>} />
          <Route path="/candidates/:id" element={<ProtectedRoute roles={STAFF}><CandidateDetail /></ProtectedRoute>} />
          <Route path="/candidates/:id/edit" element={<ProtectedRoute roles={STAFF}><CandidateFormPage /></ProtectedRoute>} />
          <Route path="/companies" element={<ProtectedRoute roles={STAFF}><Companies /></ProtectedRoute>} />
          <Route path="/companies/new" element={<ProtectedRoute roles={STAFF}><CompanyFormPage /></ProtectedRoute>} />
          <Route path="/companies/:id" element={<ProtectedRoute roles={STAFF}><CompanyDetail /></ProtectedRoute>} />
          <Route path="/companies/:id/edit" element={<ProtectedRoute roles={["admin"]}><CompanyFormPage /></ProtectedRoute>} />
          <Route path="/applications" element={<ProtectedRoute roles={STAFF}><Applications /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><AdminUsers /></ProtectedRoute>} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
