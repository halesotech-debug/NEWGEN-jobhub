import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const [profile, setProfile] = useState(null);
    const [role, setRole] = useState('');
    const [loading, setLoading] = useState(true);

  // Replace the useEffect in Dashboard.jsx with this:
      useEffect(() => {
          const fetchProfile = async () => {
              try {
                  const res = await axiosClient.get('/student/profile');
                  setProfile(res.data);
                  setRole('STUDENT');
              } catch (error) {
                  // If student profile fails, try employer
                  try {
                      const res = await axiosClient.get('/employer/profile');
                      setProfile(res.data);
                      setRole('HR');
                  } catch (err) {
                      console.log("No profile found.");
                      setRole('UNKNOWN');
                  }
              } finally {
                  setLoading(false);
              }
          };
          fetchProfile();
      }, []);

    if (loading) return <div className="text-center mt-10 font-bold text-gray-600">Loading Dashboard...</div>;

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Welcome to your Dashboard!</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Profile Card */}
                <div className="bg-white p-6 rounded shadow border-t-4 border-blue-500">
                    <h2 className="text-xl font-semibold mb-4">My Profile</h2>
                    {profile ? (
                        <div className="text-sm text-gray-600 space-y-2">
                            <p><strong>Role:</strong> {role}</p>
                            {role === 'STUDENT' ? (
                                <>
                                    <p><strong>City:</strong> {profile.city || 'Not set'}</p>
                                    <p><strong>Education:</strong> {profile.education || 'Not set'}</p>
                                    <p><strong>Skills:</strong> {profile.skills || 'Not set'}</p>
                                </>
                            ) : (
                                <>
                                    <p><strong>Company:</strong> {profile.companyName || 'Not set'}</p>
                                    <p><strong>Location:</strong> {profile.companyLocation || 'Not set'}</p>
                                </>
                            )}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500">Profile not configured yet. (Admins do not have a student/employer profile).</p>
                    )}
                </div>

                {/* Quick Actions Card */}
                <div className="bg-white p-6 rounded shadow border-t-4 border-green-500">
                    <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
                    <div className="space-y-3">
                        <Link to="/jobs" className="block text-center bg-blue-50 text-blue-700 font-semibold py-3 rounded hover:bg-blue-100 transition">
                            Browse Jobs
                        </Link>

                        {role === 'STUDENT' && (
                            <Link to="/applications" className="block text-center bg-green-50 text-green-700 font-semibold py-3 rounded hover:bg-green-100 transition">
                                My Applications
                            </Link>
                        )}

                        {role === 'HR' && (
                            <Link to="/post-job" className="block text-center bg-green-50 text-green-700 font-semibold py-3 rounded hover:bg-green-100 transition">
                                Post a New Job
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}