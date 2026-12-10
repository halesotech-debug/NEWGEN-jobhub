import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function HRProfile() {
    const [profile, setProfile] = useState({
        companyName: '', companyWebsite: '', companyLocation: '', companyDescription: ''
    });
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axiosClient.get('/employer/profile');
                setProfile(res.data);
            } catch (error) {
                console.log("No company profile found, create a new one.");
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.put('/employer/profile', profile);
            setMessage('Company profile updated successfully!');
        } catch (error) {
            setMessage('Failed to update company profile.');
        }
    };

    return (
        <div className="max-w-3xl mx-auto bg-white p-8 rounded shadow">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Company Profile</h1>

            {message && <div className="bg-blue-100 text-blue-700 p-3 rounded mb-4">{message}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Company Name</label>
                    <input type="text" name="companyName" value={profile.companyName || ''} onChange={handleChange} required
                        className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Company Website</label>
                    <input type="url" name="companyWebsite" value={profile.companyWebsite || ''} onChange={handleChange}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded" placeholder="https://example.com" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Location</label>
                    <input type="text" name="companyLocation" value={profile.companyLocation || ''} onChange={handleChange}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Company Description</label>
                    <textarea name="companyDescription" rows="4" value={profile.companyDescription || ''} onChange={handleChange}
                        className="mt-1 block w-full p-2 border border-gray-300 rounded"></textarea>
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white font-bold p-3 rounded hover:bg-blue-700 mt-4">
                    Save Company Profile
                </button>
            </form>
        </div>
    );
}