import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchUsers();
        fetchJobs();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axiosClient.get('/admin/users');
            setUsers(res.data);
        } catch (error) {
            console.error("Error fetching users", error);
        }
    };

    const fetchJobs = async () => {
        try {
            // Fetching from the new Admin endpoint
            const res = await axiosClient.get('/admin/all-jobs');
            setJobs(res.data || []);
        } catch (error) {
            console.error("Error fetching jobs", error);
        }
    };

    const toggleUserStatus = async (userId) => {
        try {
            // Using query parameter
            await axiosClient.put(`/admin/users/toggle-status?userId=${userId}`);
            fetchUsers();
        } catch (error) {
            console.error("Error toggling status", error);
        }
    };

        const approveJob = async (jobId) => {
            try {
                // Using path variable instead of query param
                await axiosClient.put(`/admin/approve-job/${jobId}`);
                setMessage('Job approved successfully!');
                fetchJobs();
                setTimeout(() => setMessage(''), 3000);
            } catch (error) {
                console.error("Error approving job", error);
            }
    };

    return (
        <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Control Center</h1>

            {message && <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{message}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* User Management */}
                <div className="bg-white rounded shadow p-6">
                    <h2 className="text-xl font-bold mb-4 border-b pb-2">User Management</h2>
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {users.map(user => (
                            <div key={user.id} className="flex justify-between items-center p-3 border rounded hover:bg-gray-50">
                                <div>
                                    <p className="font-semibold text-sm">{user.fullName}</p>
                                    <p className="text-xs text-gray-500">{user.email} | {user.role}</p>
                                </div>
                                <button
                                    onClick={() => toggleUserStatus(user.id)}
                                    className={`px-3 py-1 text-xs font-bold rounded ${user.enabled ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                                >
                                    {user.enabled ? 'Suspend' : 'Activate'}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Job Moderation */}
                <div className="bg-white rounded shadow p-6">
                    <h2 className="text-xl font-bold mb-4 border-b pb-2">Job Moderation</h2>
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {jobs.map(job => (
                            <div key={job.id} className="flex justify-between items-center p-3 border rounded hover:bg-gray-50">
                                <div>
                                    <p className="font-semibold text-sm">{job.title}</p>
                                    <p className="text-xs text-gray-500">{job.location}</p>
                                </div>
                                {job.isApproved ? (
                                    <span className="text-xs font-bold text-green-600">Approved</span>
                                ) : (
                                    <button
                                        onClick={() => approveJob(job.id)}
                                        className="px-3 py-1 text-xs font-bold bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                                    >
                                        Approve
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}