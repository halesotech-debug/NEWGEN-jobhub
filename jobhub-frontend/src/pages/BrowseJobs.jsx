import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function BrowseJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await axiosClient.get('/jobs?page=0&size=10');
                // Spring Data Page returns data in "content"
                setJobs(response.data.content || []);
            } catch (error) {
                console.error("Error fetching jobs", error);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    if (loading) return <div className="text-center mt-10">Loading jobs...</div>;

    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Browse Jobs</h1>

            <div className="grid grid-cols-1 gap-4">
                {jobs.length === 0 ? (
                    <p className="text-gray-500">No approved jobs found. (Ask Admin to approve jobs!)</p>
                ) : (
                    jobs.map((job) => (
                        <div key={job.id} className="bg-white p-6 rounded shadow border-l-4 border-blue-500 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">{job.title}</h2>
                                <p className="text-sm text-gray-600">{job.location} | {job.jobType} | {job.salary}</p>
                                <p className="text-sm text-gray-500 mt-2 line-clamp-2">{job.description}</p>
                            </div>
                            <Link to={`/jobs/${job.id}`} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 whitespace-nowrap">
                                View & Apply
                            </Link>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}