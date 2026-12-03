import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

export default function PostJob() {
    const [formData, setFormData] = useState({
        title: '', description: '', location: '', jobType: 'Full-time', salary: '', experienceRequired: ''
    });
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.post('/jobs', formData);
            setMessage('Job posted successfully! Admin will review it shortly.');
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (error) {
            setMessage('Failed to post job. Make sure you are logged in as HR.');
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded shadow">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Post a New Job</h1>

            {message && (
                <div className={`p-4 mb-4 rounded ${message.includes('success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Job Title</label>
                    <input type="text" name="title" required onChange={handleChange}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea name="description" rows="4" required onChange={handleChange}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded"></textarea>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Location</label>
                        <input type="text" name="location" required onChange={handleChange}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Salary</label>
                        <input type="text" name="salary" onChange={handleChange}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded" placeholder="e.g. 10 LPA" />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Job Type</label>
                        <select name="jobType" onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded">
                            <option value="Full-time">Full-time</option>
                            <option value="Part-time">Part-time</option>
                            <option value="Internship">Internship</option>
                            <option value="Remote">Remote</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Experience Required</label>
                        <input type="text" name="experienceRequired" onChange={handleChange}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded" placeholder="e.g. 2 Years or Fresher" />
                    </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white font-bold p-3 rounded hover:bg-blue-700">
                    Submit Job
                </button>
            </form>
        </div>
    );
}