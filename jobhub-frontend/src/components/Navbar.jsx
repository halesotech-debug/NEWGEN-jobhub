import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <nav className="bg-blue-600 p-4 text-white shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/dashboard" className="text-xl font-bold">JobHub</Link>
                <div className="space-x-4">
                    <Link to="/dashboard" className="hover:text-blue-200">Dashboard</Link>
                    <Link to="/jobs" className="hover:text-blue-200">Browse Jobs</Link>
                    <Link to="/applications" className="hover:text-blue-200">My Applications</Link>
                    <Link to="/profile" className="hover:text-blue-200">My Profile</Link>
                  <Link to="/company-profile" className="hover:text-blue-200">Company Profile</Link>
                  <Link to="/learning" className="hover:text-blue-200">Learning Hub</Link>
                    <button onClick={handleLogout} className="bg-red-500 px-3 py-1 rounded hover:bg-red-600">
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}