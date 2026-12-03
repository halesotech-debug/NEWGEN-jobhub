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

        </Route>
      </Routes>
    </Router>
  );
}

export default App;