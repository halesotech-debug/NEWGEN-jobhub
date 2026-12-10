import { useState, useEffect } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';

export default function VideoPlayer() {
    const { videoId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    // Get data passed from the Roadmap Grid
    const videoData = location.state || {};
    const videoUrl = videoData.videoUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ";
    const sequence = videoData.sequenceNumber || 1;
    const price = videoData.price || 0;
    const title = videoData.title || "Video Lesson";
    const jobId = videoData.jobId;

    const [isUnlocked, setIsUnlocked] = useState(false);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        const unlockedVideos = JSON.parse(localStorage.getItem('unlockedVideos') || "[]");
        if (price === 0 || unlockedVideos.includes(sequence)) {
            setIsUnlocked(true);
        }
    }, [price, sequence]);

    const handlePayment = () => {
        setProcessing(true);
        setTimeout(() => {
            setProcessing(false);
            setIsUnlocked(true);
            // Save unlocked status
            const unlockedVideos = JSON.parse(localStorage.getItem('unlockedVideos') || "[]");
            if (!unlockedVideos.includes(sequence)) {
                unlockedVideos.push(sequence);
                localStorage.setItem('unlockedVideos', JSON.stringify(unlockedVideos));
            }
            alert("Payment Successful! Video unlocked.");
        }, 2000);
    };

        const handleComplete = async () => {
            try {
                // Call backend to mark step as complete and unlock the next one
                await axiosClient.put(`/learning/roadmap/${jobId}/complete/${sequence}`);

                alert("Lesson completed! Returning to roadmap.");

                // Return to the Job Details page
                navigate(`/jobs/${jobId}`);
                window.location.reload(); // Refresh to get the new locked/unlocked states
            } catch (error) {
                alert("Failed to save progress.");
            }
        };

    return (
        <div className="max-w-4xl mx-auto bg-white p-8 rounded shadow">
            {/* Back button goes to the Job Details Roadmap, not Learning Hub */}
            <button
                onClick={() => { if (jobId) navigate(`/jobs/${jobId}`); else navigate(-1); }}
                className="text-blue-600 text-sm mb-4 inline-block hover:underline"
            >
                &larr; Back to Roadmap
            </button>

            <h1 className="text-2xl font-bold text-gray-800 mb-4">Step {sequence}: {title}</h1>

            <div className="bg-black text-white rounded aspect-video flex items-center justify-center mb-6 relative overflow-hidden">
                {isUnlocked ? (
                    <iframe
                        width="100%" height="100%" src={videoUrl} title="YouTube video player" frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                ) : (
                    <div className="text-center absolute inset-0 bg-black/90 flex flex-col items-center justify-center rounded">
                        <span className="text-5xl mb-4">🔒</span>
                        <h2 className="text-2xl font-bold mb-2">This video is locked</h2>
                        <p className="text-gray-400 mb-6">You must unlock this module to continue.</p>
                        <button onClick={handlePayment} disabled={processing}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded shadow disabled:opacity-50 transition">
                            {processing ? 'Processing Payment...' : `Unlock Video for ₹${price}`}
                        </button>
                    </div>
                )}
            </div>

            {isUnlocked && (
                <div className="flex justify-end border-t pt-6">
                    <button onClick={handleComplete} className="bg-green-600 text-white font-bold py-2 px-6 rounded hover:bg-green-700">
                        Mark as Completed & Next Step
                    </button>
                </div>
            )}
        </div>
    );
}