import { Outlet, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Jobs from "./pages/Jobs.jsx";
import JobDetails from "./pages/JobDetails.jsx";
import ApplyJob from "./pages/ApplyJob.jsx";
import SavedJobs from "./pages/SavedJobs.jsx";
import Candidates from "./pages/Candidates.jsx";
import CandidateDetails from "./pages/CandidateDetails.jsx";
import AddCandidate from "./pages/AddCandidate.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import NotFound from "./pages/NotFound.jsx";

// Layout for public pages: just the page content.
function PublicLayout() {
  return (
    <main className="container page">
      <Outlet />
    </main>
  );
}

// Layout for dashboard pages: sidebar + page content.
function DashboardLayout() {
  return (
    <div className="container shell">
      <Sidebar />
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:jobId" element={<JobDetails />} />
          <Route path="/jobs/:jobId/apply" element={<ApplyJob />} />
          <Route path="/saved" element={<SavedJobs />} />
          <Route path="/candidates" element={<Candidates />} />
          <Route path="/candidates/new" element={<AddCandidate />} />
          <Route path="/candidates/:candidateId" element={<CandidateDetails />} />
        </Route>
      </Routes>
      <Footer />
    </>
  );
}
