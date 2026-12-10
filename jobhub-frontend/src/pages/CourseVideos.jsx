import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function CourseVideos() {
    const { categoryId } = useParams();
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVideos = async () => {
            try {
                const res = await axiosClient.get(`/learning/categories/${categoryId}/videos`);
                setVideos(res.data);
            } catch (error) {
                console.error("Error fetching videos", error);
            } finally {
                setLoading(false);
            }
        };
        fetchVideos();
    }, [categoryId]);

    if (loading) return <div className="text-center mt-10">Loading roadmap...</div>;

    return (
        <div className="max-w-3xl mx-auto">
            <Link to="/learning" className="text-blue-600 text-sm mb-4 inline-block">&larr; Back to Learning Hub</Link>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Course Roadmap</h1>

            <div className="space-y-4">
                {videos.map((video) => (
                    <div key={video.id} className="bg-white p-4 rounded shadow flex justify-between items-center border-l-4 border-blue-500">
                        <div className="flex items-center space-x-4">
                            <span className="text-xl font-bold text-gray-400">#{video.sequenceNumber}</span>
                            <div>
                                <h3 className="font-bold text-gray-800">{video.title}</h3>
                                <p className="text-xs text-gray-500">{video.description}</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-4">
                            {video.price === 0 ? (
                                <span className="bg-green-100 text-green-700 px-3 py-1 rounded text-xs font-bold">FREE</span>
                            ) : (
                                <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded text-xs font-bold">₹{video.price}</span>
                            )}

                            <Link to={`/learning/video/${video.id}`} className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">
                                {video.price === 0 ? 'Watch Now' : 'Unlock & Watch'}
                            </Link>
                        </div>
                    </div>
                ))}
                {videos.length === 0 && <p className="text-gray-500">No videos generated for this category yet.</p>}
            </div>
        </div>
    );
}