import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function HRApplicants() {
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [applicants, setApplicants] = useState([]);

    useEffect(() => {
        const fetchMyJobs = async () => {
            try {
                const res = await axiosClient.get('/jobs/my-jobs');
                setJobs(res.data);
            } catch (error) {
                console.error("Error fetching my jobs", error);
            }
        };
        fetchMyJobs();
    }, []);

    const handleViewApplicants = async (job) => {
        setSelectedJob(job);
        try {
            const res = await axiosClient.get(`/applications/job/${job.id}`);
            setApplicants(res.data);
        } catch (error) {
            console.error("Error fetching applicants", error);
        }
    };

    const updateStatus = async (appId, newStatus) => {
        try {
            await axiosClient.put(`/applications/${appId}/status?status=${newStatus}`);
            handleViewApplicants(selectedJob); // Refresh list
        } catch (error) {
            console.error("Error updating status", error);
        }
    };

    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Manage Applicants</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Jobs List */}
                <div className="bg-white rounded shadow p-4">
                    <h2 className="font-bold text-lg mb-4 border-b pb-2">My Posted Jobs</h2>
                    <div className="space-y-2">
                        {jobs.length === 0 ? <p className="text-sm text-gray-500">No jobs posted yet.</p> :
                            jobs.map(job => (
                                <div key={job.id} onClick={() => handleViewApplicants(job)}
                                     className={`p-3 rounded cursor-pointer border ${selectedJob?.id === job.id ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50 border-transparent'}`}>
                                    <p className="font-semibold text-sm">{job.title}</p>
                                    <p className="text-xs text-gray-500">{job.location}</p>
                                </div>
                            ))
                        }
                    </div>
                </div>

                {/* Applicants List */}
                <div className="md:col-span-2 bg-white rounded shadow p-4">
                    <h2 className="font-bold text-lg mb-4 border-b pb-2">
                        {selectedJob ? `Applicants for ${selectedJob.title}` : 'Select a job to view applicants'}
                    </h2>

                    <div className="space-y-4">
                        {applicants.map(app => (
                            <div key={app.id} className="border p-4 rounded flex justify-between items-center">
                                <div>
                                    <p className="font-bold">{app.student?.fullName || 'Unknown Student'}</p>
                                    <p className="text-sm text-gray-600">{app.student?.email || 'No email'}</p>
                                    <p className="text-sm mt-2"><strong>Cover Letter:</strong> {app.coverLetter || 'None'}</p>

                                    {app.resumeUrl ? (
                                        <a href={`http://localhost:8080/api/files/download/${app.resumeUrl}`} target="_blank" rel="noreferrer"
                                           className="inline-block mt-2 text-sm text-blue-600 hover:underline">
                                           📄 View Attached Resume
                                        </a>
                                    ) : (
                                        <p className="text-sm text-gray-400 mt-2">No resume attached</p>
                                    )}
                                </div>
                                <div className="flex flex-col space-y-2">
                                    <span className="text-xs font-bold text-center bg-gray-100 p-1 rounded">{app.status}</span>
                                    <button onClick={() => updateStatus(app.id, 'SHORTLISTED')} className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600">Shortlist</button>
                                    <button onClick={() => updateStatus(app.id, 'REJECTED')} className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">Reject</button>
                                </div>
                            </div>
                        ))}
                        {selectedJob && applicants.length === 0 && (
                            <p className="text-gray-500">No one has applied for this job yet.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}