import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function MyApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApps = async () => {
            try {
                const res = await axiosClient.get('/applications/my-applications');
                setApplications(res.data);
            } catch (error) {
                console.error("Error fetching applications", error);
            } finally {
                setLoading(false);
            }
        };
        fetchApps();
    }, []);

    if (loading) return <div className="text-center mt-10">Loading your applications...</div>;

    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">My Applications</h1>

            {applications.length === 0 ? (
                <p className="text-gray-500">You haven't applied to any jobs yet.</p>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {applications.map((app) => (
                        <div key={app.id} className="bg-white p-6 rounded shadow border-l-4 border-blue-500 flex flex-col md:flex-row justify-between items-start md:items-center">
                            <div className="mb-4 md:mb-0">
                                <h2 className="text-2xl font-bold text-gray-800">{app.jobTitle}</h2>
                                <p className="text-sm text-gray-600 mb-2">{app.jobLocation} | Applied on: {new Date(app.appliedAt).toLocaleDateString()}</p>
                                <p className="text-sm text-gray-500 italic">Company: {app.companyName}</p>
                            </div>

                            <div className="flex flex-col items-end space-y-3">
                                <span className={`px-4 py-1 rounded-full text-sm font-bold ${
                                    app.status === 'APPLIED' ? 'bg-blue-100 text-blue-700' :
                                    app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700' :
                                    app.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                    'bg-gray-100 text-gray-700'
                                }`}>
                                    {app.status.replace('_', ' ')}
                                </span>

                                <div className="flex space-x-2">
                                    <Link to={`/jobs/${app.jobId}`} className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded hover:bg-gray-200">
                                        View Job
                                    </Link>

                                    {/* Use app.jobId here to go to the roadmap */}
                                    <Link to={`/jobs/${app.jobId}`} className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">
                                        View Roadmap & Videos
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}