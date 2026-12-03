import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function MyApplications() {
    const [applications, setApplications] = useState([]);

    useEffect(() => {
        const fetchApps = async () => {
            try {
                const res = await axiosClient.get('/applications/my-applications');
                setApplications(res.data);
            } catch (error) {
                console.error("Error fetching applications", error);
            }
        };
        fetchApps();
    }, []);

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">My Applications</h1>
            {applications.length === 0 ? (
                <p className="text-gray-500">You haven't applied to any jobs yet.</p>
            ) : (
                <div className="space-y-4">
                    {applications.map((app) => (
                        <div key={app.id} className="bg-white p-6 rounded shadow flex justify-between items-center border-l-4 border-blue-500">
                            <div>
                                <h2 className="text-xl font-bold">{app.job.title}</h2>
                                <p className="text-sm text-gray-600">{app.job.location}</p>
                                <p className="text-xs text-gray-400 mt-2">Applied on: {new Date(app.appliedAt).toLocaleDateString()}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                                app.status === 'APPLIED' ? 'bg-blue-100 text-blue-700' :
                                app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700' :
                                'bg-red-100 text-red-700'
                            }`}>
                                {app.status}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}