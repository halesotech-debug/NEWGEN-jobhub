import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function PremiumMembership() {
    const [isPremium, setIsPremium] = useState(false);
    const [membership, setMembership] = useState(null);
    const [settings, setSettings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [buying, setBuying] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const statusRes = await axiosClient.get('/student/membership/status');
            setIsPremium(statusRes.data);

            const memRes = await axiosClient.get('/student/membership');
            setMembership(memRes.data);

            const settingsRes = await axiosClient.get('/settings');
            setSettings(settingsRes.data);
        } catch (error) { console.error(error); }
        finally { setLoading(false); }
    };

    const handlePurchase = async () => {
        setBuying(true);
        try {
            await axiosClient.post('/student/membership/purchase');
            setMessage('✅ Premium membership activated! You can now see HR contacts.');
            fetchData();
            setTimeout(() => setMessage(''), 5000);
        } catch (error) {
            setMessage('Failed to purchase premium.');
        } finally {
            setBuying(false);
        }
    };

    if (loading) return <div className="text-center mt-10">Loading...</div>;

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded shadow">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">🌟 Student Premium Membership</h1>

            {message && <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{message}</div>}

            {isPremium && membership ? (
                <div className="bg-green-50 border border-green-300 p-6 rounded">
                    <h2 className="text-2xl font-bold text-green-800 mb-2">✅ Premium Active!</h2>
                    <p className="text-sm text-gray-600">Expires: {new Date(membership.expiresAt).toLocaleDateString()}</p>
                    <p className="text-sm text-gray-600 mt-2">You can now see HR contact details on all your applications.</p>
                </div>
            ) : (
                <>
                    <p className="text-gray-700 mb-6">
                        Unlock HR contact details (email & phone) for every job you apply to.
                    </p>
                    <ul className="text-sm text-gray-700 space-y-2 mb-8">
                        <li>✅ See HR's name, email, and phone</li>
                        <li>✅ Contact recruiters directly</li>
                        <li>✅ Stand out from other applicants</li>
                    </ul>
                    <p className="text-4xl font-bold text-purple-600 text-center mb-6">
                        ₹{settings?.studentPremiumPrice || 299}
                    </p>
                    <button onClick={handlePurchase} disabled={buying}
                        className="w-full bg-purple-600 text-white font-bold py-3 rounded hover:bg-purple-700 disabled:opacity-50">
                        {buying ? 'Processing...' : `Buy Premium for ₹${settings?.studentPremiumPrice || 299}`}
                    </button>
                </>
            )}
        </div>
    );
}