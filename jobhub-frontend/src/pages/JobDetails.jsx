import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function JobDetails() {
    const { id } = useParams();
    const [job, setJob] = useState(null);
    const [coverLetter, setCoverLetter] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchJob = async () => {
            try {
                // Since we don't have a single job endpoint, we fetch all and find
                const response = await axiosClient.get('/jobs?size=100');
                const foundJob = response.data.content.find(j => j.id === parseInt(id));
                setJob(foundJob);
            } catch (error) {
                console.error("Error fetching job", error);
            }
        };
        fetchJob();
    }, [id]);

    const handleApply = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.post(`/applications/job/${id}`, { coverLetter });
            setMessage('Successfully applied for the job!');
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to apply. You may have already applied.');
        }
    };

    if (!job) return <div className="text-center mt-10">Loading job details...</div>;

    return (
        <div className="max-w-3xl mx-auto bg-white p-8 rounded shadow">
            <h1 className="text-3xl font-bold text-blue-700 mb-2">{job.title}</h1>
            <p className="text-gray-600 mb-6">{job.location} | {job.jobType} | {job.salary}</p>

            <div className="mb-8">
                <h2 className="text-xl font-semibold mb-2">Job Description</h2>
                <p className="text-gray-700 whitespace-pre-line">{job.description}</p>
            </div>

            {message && (
                <div className={`p-4 mb-4 rounded ${message.includes('Success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {message}
                </div>
            )}

            <form onSubmit={handleApply} className="border-t pt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Cover Letter (Optional)</label>
                <textarea
                    className="w-full p-3 border border-gray-300 rounded mb-4"
                    rows="4"
                    placeholder="Why are you a good fit for this role?"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                ></textarea>
                <button type="submit" className="w-full bg-green-600 text-white font-bold p-3 rounded hover:bg-green-700">
                    Apply Now
                </button>
            </form>
        </div>
    );
}