import { Navigate, Route, Routes } from "react-router-dom";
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
import CreateJob from "./pages/CreateJob";
import AddCandidate from "./pages/AddCandidate";
import AdminUsers from "./pages/AdminUsers";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

// Logged-in users have no reason to see the login/register screens.
function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="state">Loading…</p>;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  const STAFF = ["recruiter", "admin"];
  return (
    <div className="app">
      <Header />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/new" element={<ProtectedRoute><CreateJob /></ProtectedRoute>} />
          <Route path="/jobs/:jobId" element={<JobDetails />} />
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/saved" element={<ProtectedRoute roles={["candidate"]}><SavedJobs /></ProtectedRoute>} />
          <Route path="/my-applications" element={<ProtectedRoute roles={["candidate"]}><MyApplications /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute roles={STAFF}><Dashboard /></ProtectedRoute>} />
          <Route path="/candidates" element={<ProtectedRoute roles={STAFF}><Candidates /></ProtectedRoute>} />
          <Route path="/candidates/new" element={<ProtectedRoute roles={STAFF}><AddCandidate /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><AdminUsers /></ProtectedRoute>} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
