import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function StudentProfile() {
    const [profile, setProfile] = useState({
        mobileNumber: '', city: '', education: '', skills: '', experience: '', resumeUrl: ''
    });
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axiosClient.get('/student/profile');
                setProfile(res.data);
            } catch (error) {
                console.log("No profile found, you can create one.");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

    const handleFileChange = (e) => setFile(e.target.files[0]);

    const handleUpload = async () => {
        if (!file) return setMessage({ text: "Please select a file first.", type: "error" });

        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await axiosClient.post('/files/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setProfile({ ...profile, resumeUrl: res.data });
            setMessage({ text: 'Resume uploaded successfully!', type: 'success' });
        } catch (error) {
            setMessage({ text: 'Upload failed. Only PDF/DOCX allowed.', type: 'error' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.put('/student/profile', profile);
            setMessage({ text: 'Profile updated successfully!', type: 'success' });
        } catch (error) {
            setMessage({ text: 'Failed to update profile.', type: 'error' });
        }
    };

    if (loading) return <div className="text-center mt-10">Loading profile...</div>;

    return (
        <div className="max-w-3xl mx-auto bg-white p-8 rounded shadow">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">My Student Profile</h1>

            {message.text && (
                <div className={`p-4 mb-4 rounded ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {message.text}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
                        <input type="text" name="mobileNumber" value={profile.mobileNumber || ''} onChange={handleChange}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">City</label>
                        <input type="text" name="city" value={profile.city || ''} onChange={handleChange}
                            className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Education</label>
                    <input type="text" name="education" value={profile.education || ''} onChange={handleChange}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Skills (Comma separated)</label>
                    <input type="text" name="skills" value={profile.skills || ''} onChange={handleChange}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded" placeholder="e.g. Java, React, Spring Boot" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Experience</label>
                    <input type="text" name="experience" value={profile.experience || ''} onChange={handleChange}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded" placeholder="e.g. Fresher or 2 Years" />
                </div>

                <div className="border-t pt-4 mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Resume (PDF/DOCX)</label>
                    {profile.resumeUrl && (
                        <p className="text-sm text-green-600 mb-2 font-bold">
                            ✅ Current Resume: {profile.resumeUrl}
                        </p>
                    )}
                    <div className="flex space-x-2 items-center">
                        <input type="file" onChange={handleFileChange} accept=".pdf,.docx"
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                        <button type="button" onClick={handleUpload} className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900 whitespace-nowrap">
                            Upload Resume
                        </button>
                    </div>
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white font-bold p-3 rounded hover:bg-blue-700 mt-6">
                    Save Profile
                </button>
            </form>
        </div>
    );
}