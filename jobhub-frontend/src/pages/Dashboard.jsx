import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const [role, setRole] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setRole(payload.role || 'UNKNOWN');
            } catch (e) {
                console.error("Failed to decode token", e);
            }
        }
    }, []);

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Welcome to your Dashboard!</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded shadow border-t-4 border-blue-500">
                    <h2 className="text-xl font-semibold mb-4">Account Info</h2>
                    <p className="text-sm text-gray-600">
                        <strong>Role:</strong> {role.replace('ROLE_', '')}
                    </p>
                </div>

                <div className="bg-white p-6 rounded shadow border-t-4 border-green-500">
                    <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
                    <div className="space-y-3">
                        <Link to="/jobs" className="block text-center bg-blue-50 text-blue-700 font-semibold py-3 rounded hover:bg-blue-100 transition">
                            Browse Jobs
                        </Link>

                        {role.includes('STUDENT') && (
                            <Link to="/applications" className="block text-center bg-green-50 text-green-700 font-semibold py-3 rounded hover:bg-green-100 transition">
                                My Applications
                            </Link>
                        )}

                        {role.includes('HR') && (
                            <>
                                <Link to="/post-job" className="block text-center bg-green-50 text-green-700 font-semibold py-3 rounded hover:bg-green-100 transition">
                                    Post a New Job
                                </Link>
                                <Link to="/manage-applicants" className="block text-center bg-blue-50 text-blue-700 font-semibold py-3 rounded hover:bg-blue-100 transition">
                                    Manage Applicants
                                </Link>
                            </>
                        )}

                                            {role === 'ADMIN' && (
                                                <Link to="/admin" className="block text-center bg-purple-50 text-purple-700 font-semibold py-3 rounded hover:bg-purple-100 transition">
                                                    Admin Control Center
                                                </Link>
                                            )}
                    </div>
                </div>
            </div>
        </div>
    );
}