import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function LearningHub() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

       useEffect(() => {
           const fetchCategories = async () => {
               try {
                   const res = await axiosClient.get('/learning/categories');
                   // SAFE CHECK: If backend returns null, default to empty array
                   setCategories(Array.isArray(res.data) ? res.data : []);
               } catch (error) {
                   console.error("Error fetching categories", error);
                   setCategories([]);
               } finally {
                   setLoading(false);
               }
           };
           fetchCategories();
       }, []);
    if (loading) return <div className="text-center mt-10 font-bold">Loading Learning Hub...</div>;

    return (
        <div className="max-w-6xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Learning Hub</h1>
            <p className="text-gray-600 mb-8">Upgrade your skills with our auto-generated, industry-ready roadmaps.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {categories.map((cat) => (
                    <div key={cat.id} className="bg-white rounded shadow p-6 border-t-4 border-blue-500 flex flex-col justify-between hover:shadow-lg transition">
                        <div>
                            <h2 className="text-xl font-bold text-gray-800 mb-2">{cat.name}</h2>
                            <p className="text-sm text-gray-500 mb-4">{cat.description || 'Master this skill with our roadmap.'}</p>
                        </div>
                        <Link to={`/learning/category/${cat.id}`} className="block text-center bg-blue-50 text-blue-700 font-semibold py-2 rounded hover:bg-blue-100 transition">
                            View Roadmap
                        </Link>
                    </div>
                ))}
                {categories.length === 0 && <p className="text-gray-500 col-span-3 text-center">No learning categories available yet. Ask HR to post a job!</p>}
            </div>
        </div>
    );
}