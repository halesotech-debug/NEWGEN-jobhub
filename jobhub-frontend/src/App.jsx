import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BrowseJobs from './pages/BrowseJobs';
import JobDetails from './pages/JobDetails';
import MyApplications from './pages/MyApplications';
import Layout from './components/Layout';
import PostJob from './pages/PostJob';
import HRApplicants from './pages/HRApplicants';
import AdminDashboard from './pages/AdminDashboard';
import StudentProfile from './pages/StudentProfile';
import HRProfile from './pages/HRProfile';
import LearningHub from './pages/LearningHub';
import CourseVideos from './pages/CourseVideos';
import VideoPlayer from './pages/VideoPlayer';


function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes (Wrapped in Layout with Navbar) */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/jobs" element={<BrowseJobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/applications" element={<MyApplications />} />

        <Route path="/post-job" element={<PostJob />} />
        <Route path="/manage-applicants" element={<HRApplicants />} />

<Route path="/admin" element={<AdminDashboard />} />

<Route path="/profile" element={<StudentProfile />} />

<Route path="/company-profile" element={<HRProfile />} />


<Route path="/learning" element={<LearningHub />} />
<Route path="/learning/category/:categoryId" element={<CourseVideos />} />
<Route path="/learning/video/:videoId" element={<VideoPlayer />} />

        </Route>
      </Routes>
    </Router>
  );
}

export default App;