import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function JobDetails() {
    const { id } = useParams();
    const [job, setJob] = useState(null);
    const [coverLetter, setCoverLetter] = useState('');
    const [message, setMessage] = useState('');
    const [roadmap, setRoadmap] = useState([]);
    const [applied, setApplied] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // 1. Check if we have already applied by looking at our application history
    useEffect(() => {
        const fetchJobAndApplication = async () => {
            try {
                // Fetch Job Details
                const jobRes = await axiosClient.get('/jobs?size=100');
                const foundJob = jobRes.data.content.find(j => j.id === parseInt(id));
                setJob(foundJob);

                // Fetch My Applications to check if we applied to this job
                const appRes = await axiosClient.get('/applications/my-applications');
                const existingApp = appRes.data.find(app => app.jobTitle === foundJob.title && app.jobLocation === foundJob.location);

                if (existingApp) {
                    setApplied(true);
                    // If applied, fetch the roadmap from the DB
                    const roadmapRes = await axiosClient.get(`/learning/roadmap/${id}`);
                    setRoadmap(roadmapRes.data || []);
                }
            } catch (error) {
                console.error("Error loading data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchJobAndApplication();
    }, [id]);

    const handleApply = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Apply
            const response = await axiosClient.post(`/applications/job/${id}`, { coverLetter });
            setMessage(response.data.message);
            setApplied(true);

            // Fetch the roadmap from the DB immediately
            const roadmapRes = await axiosClient.get(`/learning/roadmap/${id}`);
            setRoadmap(roadmapRes.data || []);

        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to apply.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center mt-10">Loading...</div>;
    if (!job) return <div className="text-center mt-10">Job not found</div>;

    // RENDER THE ROADMAP GRID
    if (applied) {
        return (
            <div className="max-w-5xl mx-auto bg-white p-8 rounded shadow">
                <div className="text-center mb-8">
                    <span className="text-5xl">🎯</span>
                    <h1 className="text-3xl font-bold text-green-600 mt-4">Your Personalized Roadmap</h1>
                    <p className="text-gray-600 mt-2">Follow the steps below. You must finish a step to unlock the next.</p>
                </div>

                {roadmap.length === 0 ? (
                    <p className="text-center text-gray-500">Loading roadmap data... (If this stays blank, the backend failed to generate videos).</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        {roadmap.map((video) => {
                            const isFirst = video.sequenceNumber === 1;
                            const previousCompleted = isFirst || roadmap.find(r => r.sequenceNumber === video.sequenceNumber - 1)?.isCompleted;

                            return (
                                <div key={video.id} className="border rounded-lg p-4 flex flex-col justify-between shadow-sm">
                                    <div>
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">Step {video.sequenceNumber}</span>
                                            {video.isCompleted ? (
                                                <span className="text-xs font-bold text-green-600">✅ Done</span>
                                            ) : video.isUnlocked ? (
                                                <span className="text-xs font-bold text-green-600">Unlocked</span>
                                            ) : (
                                                <span className="text-xs font-bold text-red-500">🔒 Locked</span>
                                            )}
                                        </div>
                                        <h3 className="font-bold text-gray-800 mt-2">{video.title}</h3>
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{video.description}</p>
                                    </div>

                                    <div className="mt-4">
                                        {video.isUnlocked ? (
                                            <Link
                                                to={`/learning/video/${video.id}`}
                                                state={{
                                                    videoUrl: video.videoUrl,
                                                    sequenceNumber: video.sequenceNumber,
                                                    title: video.title,
                                                    price: video.price,
                                                    jobId: job.id
                                                }}
                                                className="block text-center bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 w-full"
                                            >
                                                {video.isCompleted ? "Rewatch Video" : "Watch Now"}
                                            </Link>
                                        ) : (
                                            <button
                                                disabled={!previousCompleted}
                                                className={`block text-center w-full font-bold py-2 rounded ${!previousCompleted ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-orange-500 text-white hover:bg-orange-600'}`}
                                            >
                                                {!previousCompleted ? "Finish Previous Step" : "Unlock & Watch"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                <button onClick={() => navigate('/dashboard')} className="w-full bg-gray-200 text-gray-800 font-bold py-3 rounded hover:bg-gray-300">
                    Back to Dashboard
                </button>
            </div>
        );
    }

    // RENDER THE APPLY FORM
    return (
        <div className="max-w-3xl mx-auto bg-white p-8 rounded shadow">
            <h1 className="text-3xl font-bold text-blue-700 mb-2">{job.title}</h1>
            <p className="text-gray-600 mb-6">{job.location} | {job.jobType} | {job.salary}</p>

            <div className="mb-8">
                <h2 className="text-xl font-semibold mb-2">Job Description</h2>
                <p className="text-gray-700 whitespace-pre-line">{job.description}</p>
            </div>

            {message && <div className="p-4 mb-4 rounded bg-red-100 text-red-700">{message}</div>}

            <form onSubmit={handleApply} className="border-t pt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Cover Letter (Optional)</label>
                <textarea
                    className="w-full p-3 border border-gray-300 rounded mb-4"
                    rows="4"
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