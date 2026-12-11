import { useState, useEffect } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function VideoPlayer() {
    const { videoId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    // Get data passed from the Roadmap Grid
    const videoData = location.state || {};
    const videoUrl = videoData.videoUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ";
    const sequence = videoData.sequenceNumber || 1;
    const title = videoData.title || "Video Lesson";
    const jobId = videoData.jobId;

    const [isUnlocked, setIsUnlocked] = useState(true); // Always unlocked if they are here

    const handleComplete = async () => {
        try {
            // Call backend to mark step as complete and unlock the next one
            await axiosClient.put(`/learning/roadmap/${jobId}/complete/${sequence}`);

            alert("Lesson completed! Next step unlocked.");

            // Return to the Job Details page (Roadmap)
            navigate(`/jobs/${jobId}`);
            window.location.reload(); // Refresh to get the new locked/unlocked states
        } catch (error) {
            console.error("Error completing step", error);
            alert("Failed to save progress.");
        }
    };

    return (
        <div className="max-w-4xl mx-auto bg-white p-8 rounded shadow">
            {/* Back button goes to the Job Details Roadmap */}
            <button
                onClick={() => { if (jobId) navigate(`/jobs/${jobId}`); else navigate(-1); }}
                className="text-blue-600 text-sm mb-4 inline-block hover:underline"
            >
                &larr; Back to Roadmap
            </button>

            <h1 className="text-2xl font-bold text-gray-800 mb-4">Step {sequence}: {title}</h1>

            <div className="bg-black text-white rounded aspect-video flex items-center justify-center mb-6 relative overflow-hidden">
                <iframe
                    width="100%"
                    height="100%"
                    src={videoUrl}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                ></iframe>
            </div>

            <div className="flex justify-end border-t pt-6">
                <button
                    onClick={handleComplete}
                    className="bg-green-600 text-white font-bold py-2 px-6 rounded hover:bg-green-700"
                >
                    Mark as Completed & Next Step
                </button>
            </div>
        </div>
    );
}