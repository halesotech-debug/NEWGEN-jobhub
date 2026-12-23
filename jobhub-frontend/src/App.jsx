import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Landing from './pages/Landing';
import Layout from './components/Layout';

import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOtp from './pages/VerifyOtp';

import Dashboard from './pages/Dashboard';
import StudentProfile from './pages/StudentProfile';
import BrowseJobs from './pages/BrowseJobs';
import JobDetails from './pages/JobDetails';
import MyApplications from './pages/MyApplications';
import PremiumMembership from './pages/PremiumMembership';

import HRDashboard from './pages/HRDashboard';
import HRProfile from './pages/HRProfile';
import PostJob from './pages/PostJob';
import HRApplicants from './pages/HRApplicants';
import HRMarketplace from './pages/HRMarketplace';

import AdminDashboard from './pages/AdminDashboard';
import AdminSettings from './pages/AdminSettings';
import AdminJobsApproval from './pages/AdminJobsApproval';

import LearningHub from './pages/LearningHub';
import CourseVideos from './pages/CourseVideos';
import VideoPlayer from './pages/VideoPlayer';
import JobRoadmapPage from './pages/JobRoadmapPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />

        <Route element={<Layout />}>
          {/* Student dashboard */}
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Student */}
          <Route path="/profile" element={<StudentProfile />} />
          <Route path="/jobs" element={<BrowseJobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/my-applications" element={<MyApplications />} />
          <Route path="/applications" element={<MyApplications />} />
          <Route path="/premium" element={<PremiumMembership />} />

          {/* HR */}
          <Route path="/hr-dashboard" element={<HRDashboard />} />
          <Route path="/post-job" element={<PostJob />} />
          <Route path="/manage-applicants" element={<HRApplicants />} />
          <Route path="/applicants" element={<HRApplicants />} />
          <Route path="/marketplace" element={<HRMarketplace />} />
          <Route path="/company-profile" element={<HRProfile />} />

          {/* Admin */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/jobs/approval" element={<AdminJobsApproval />} />

          {/* Learning Hub */}
          <Route path="/learning" element={<LearningHub />} />
          <Route path="/learning/track/:code" element={<CourseVideos />} />
          <Route path="/learning/player" element={<VideoPlayer />} />
          <Route path="/learning/job/:jobId" element={<JobRoadmapPage />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;