import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const PRIORITY_STYLES = {
  CORE: 'bg-blue-100 text-blue-800',
  ADDITIONAL: 'bg-amber-100 text-amber-800',
  SPECIALIZATION: 'bg-purple-100 text-purple-800',
  GENERAL: 'bg-gray-100 text-gray-700',
};

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [profile, setProfile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [message, setMessage] = useState('');
  const [applied, setApplied] = useState(false);
  const [loading, setLoading] = useState(true);

  const [lang, setLang] = useState('EN');
  const [videos, setVideos] = useState([]);
  const [interview, setInterview] = useState([]);
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [payingTopic, setPayingTopic] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const jobRes = await axiosClient.get('/jobs?size=100');
        const foundJob = jobRes.data.content.find((j) => j.id === parseInt(id));
        setJob(foundJob);

        try {
          const profileRes = await axiosClient.get('/student/profile');
          setProfile(profileRes.data);
        } catch (e) {}

        try {
          const appRes = await axiosClient.get('/applications/my-applications');
          const existingApp = appRes.data.find((app) => app.jobId === parseInt(id));
          if (existingApp) setApplied(true);
        } catch (e) {}
      } catch (error) {
        console.error('Error loading data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    if (!applied || !id) return;
    setRoadmapLoading(true);
    Promise.all([
      axiosClient.get(`/learning/job/${id}/videos?lang=${lang}`),
      axiosClient.get(`/learning/interview-videos?lang=${lang}`),
    ])
      .then(([vRes, iRes]) => {
        setVideos(vRes.data || []);
        setInterview(iRes.data || []);
      })
      .catch((err) => {
        console.error('Curated roadmap fetch failed', err);
        setVideos([]);
        setInterview([]);
      })
      .finally(() => setRoadmapLoading(false));
  }, [applied, id, lang]);

  const handleApply = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axiosClient.post(`/applications/job/${id}`, { coverLetter });
      setMessage(response.data.message || 'Application submitted!');
      setApplied(true);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to apply.');
    } finally {
      setLoading(false);
    }
  };

  const openPlayer = (v, idx) => {
    navigate('/learning/player', {
      state: {
        url: v.url,
        topicName: v.topicName,
        topicCode: v.topicCode,
        priority: v.priority,
        isFree: true,
        price: 0,
        fallbackUsed: v.fallbackUsed,
        lang,
        trackCode: `JOB-${id}`,
        idx,
      },
    });
  };

  const handleUnlockOrWatch = async (v, idx) => {
    if (v.isFree || v.unlocked || v.price === 0) {
      openPlayer(v, idx);
      return;
    }

    setPayingTopic(v.topicCode);
    try {
      const orderRes = await axiosClient.post('/payments/create-video-order', {
        topicCode: v.topicCode,
        topicName: v.topicName,
        price: v.price,
      });
      const order = orderRes.data;

      if (order.alreadyUnlocked) {
        setVideos((prev) =>
          prev.map((x) => (x.topicCode === v.topicCode ? { ...x, unlocked: true } : x))
        );
        openPlayer(v, idx);
        return;
      }

      if (order.mock === 'true' || !order.keyId) {
        await axiosClient.post('/payments/verify-video-payment', {
          razorpayOrderId: order.orderId,
          razorpayPaymentId: 'pay_mock_' + Date.now(),
          razorpaySignature: 'mock_sig',
          topicCode: v.topicCode,
        });
        setVideos((prev) =>
          prev.map((x) => (x.topicCode === v.topicCode ? { ...x, unlocked: true } : x))
        );
        openPlayer(v, idx);
        return;
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'JobHub',
        description: `Unlock: ${v.topicName}`,
        order_id: order.orderId,
        prefill: { name: order.userName || '', email: order.userEmail || '' },
        theme: { color: '#2563eb' },
        handler: async (response) => {
          try {
            await axiosClient.post('/payments/verify-video-payment', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              topicCode: v.topicCode,
            });
            setVideos((prev) =>
              prev.map((x) => (x.topicCode === v.topicCode ? { ...x, unlocked: true } : x))
            );
            openPlayer(v, idx);
          } catch (err) {
            console.error('Verify failed', err);
            alert('Payment verification failed.');
          }
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error('Payment failed', err);
      alert('Could not start payment. Please try again.');
    } finally {
      setPayingTopic(null);
    }
  };

  const openInterview = (v) => {
    navigate('/learning/player', {
      state: {
        url: v.url,
        topicName: v.title,
        topicCode: 'INTERVIEW',
        priority: 'GENERAL',
        isFree: true,
        price: 0,
        fallbackUsed: v.fallbackUsed,
        lang,
        trackCode: `JOB-${id}`,
        idx: -1,
      },
    });
  };

  if (loading) return <div className="text-center mt-10">Loading...</div>;
  if (!job) return <div className="text-center mt-10">Job not found</div>;

  if (applied) {
    return (
      <div className="max-w-5xl mx-auto bg-white p-8 rounded shadow">
        <div className="text-center mb-6">
          <span className="text-5xl">🎯</span>
          <h1 className="text-3xl font-bold text-green-600 mt-4">Application Submitted!</h1>
          <p className="text-gray-600 mt-2">
            {message || 'Your application has been received. Here is your personalized roadmap.'}
          </p>
        </div>

        <div className="flex justify-end mb-4">
          <div className="flex gap-1 bg-gray-100 rounded p-1">
            <button onClick={() => setLang('EN')} className={`px-3 py-1.5 text-sm rounded font-medium ${lang === 'EN' ? 'bg-white shadow text-blue-700' : 'text-gray-600'}`}>English</button>
            <button onClick={() => setLang('TA')} className={`px-3 py-1.5 text-sm rounded font-medium ${lang === 'TA' ? 'bg-white shadow text-blue-700' : 'text-gray-600'}`}>தமிழ் (Tamil)</button>
          </div>
        </div>

        {roadmapLoading && <p className="text-center text-gray-500 py-6">Loading curated roadmap…</p>}

        {!roadmapLoading && videos.length === 0 && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-4 mb-6">
            No curated videos matched this job yet. Admin may need to add skill URLs during job approval.
          </div>
        )}

        {!roadmapLoading && videos.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {videos.map((v, idx) => {
              const unlocked = v.isFree || v.unlocked || v.price === 0;
              return (
                <div key={v.trackVideoId || `${v.topicCode}-${idx}`} className="border rounded-lg p-4 flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">Step {idx + 1}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${PRIORITY_STYLES[v.priority] || PRIORITY_STYLES.GENERAL}`}>{v.priority}</span>
                    </div>
                    <h3 className="font-bold text-gray-800 mt-2">{v.topicName}</h3>
                    <p className="text-xs text-gray-400 mt-1 font-mono">{v.topicCode}</p>
                    {v.fallbackUsed && <p className="text-xs text-amber-600 mt-1">Tamil unavailable — playing English</p>}
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      {unlocked ? (
                        <span className="text-xs px-2 py-0.5 rounded font-semibold bg-green-100 text-green-800">Unlocked</span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded font-semibold bg-amber-100 text-amber-800">₹{v.price}</span>
                      )}
                    </div>
                    <button
                      onClick={() => handleUnlockOrWatch(v, idx)}
                      disabled={payingTopic === v.topicCode}
                      className="block text-center bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 w-full disabled:opacity-50"
                    >
                      {payingTopic === v.topicCode ? 'Processing…' : unlocked ? 'Watch Now' : 'Unlock & Watch'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!roadmapLoading && interview.length > 0 && (
          <div className="border-t pt-6 mb-8">
            <h2 className="text-lg font-bold text-gray-800 mb-3">🎤 Interview Preparation</h2>
            <div className="space-y-2">
              {interview.map((v) => (
                <div key={v.id} className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-emerald-900">{v.title}</h3>
                    {v.fallbackUsed && <p className="text-xs text-emerald-700">Tamil not available — playing English</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-1 rounded-md bg-green-100 text-green-800 font-semibold">Free</span>
                    <button onClick={() => openInterview(v)} className="px-3 py-1.5 rounded-md bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700">Watch</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={() => navigate(`/learning/job/${id}`)} className="flex-1 bg-emerald-600 text-white font-bold py-3 rounded hover:bg-emerald-700">🎓 Open Full Roadmap Page</button>
          <button onClick={() => navigate('/learning')} className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded hover:bg-indigo-700">📚 Browse All Curated Tracks</button>
          <button onClick={() => navigate('/dashboard')} className="flex-1 bg-gray-200 text-gray-800 font-bold py-3 rounded hover:bg-gray-300">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded shadow">
      <h1 className="text-3xl font-bold text-blue-700 mb-2">{job.title}</h1>
      <p className="text-gray-600 mb-6">{job.location} | {job.jobType} | {job.salaryRange}</p>
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-2">Job Description</h2>
        <p className="text-gray-700 whitespace-pre-line">{job.description}</p>
      </div>
      <div className="mb-6 bg-blue-50 p-4 rounded">
        <p className="text-sm text-gray-700"><strong>Required Skills:</strong> {job.requiredSkills || 'Not specified'}</p>
        <p className="text-sm text-gray-700"><strong>Experience:</strong> {job.experienceRequired || 'Not specified'}</p>
        <p className="text-sm text-gray-700"><strong>Qualification:</strong> {job.qualification || 'Not specified'}</p>
        <p className="text-sm text-gray-700"><strong>Deadline:</strong> {job.applicationDeadline || 'Open'}</p>
      </div>
      {message && <div className="p-4 mb-4 rounded bg-red-100 text-red-700">{message}</div>}
      <div className="mb-4 bg-green-50 p-4 rounded">
        <p className="text-sm font-bold text-green-700">📄 Resume Status</p>
        {profile && profile.resumeUrl ? (
          <p className="text-sm text-green-600">Your resume ({profile.resumeUrl}) will be automatically attached.</p>
        ) : (
          <p className="text-sm text-red-600">⚠️ No resume uploaded. Please <Link to="/profile" className="underline">upload your resume</Link> first.</p>
        )}
      </div>
      <form onSubmit={handleApply} className="border-t pt-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Cover Letter (Optional)
          {profile && <span className="text-xs text-gray-400 ml-2">(Hi, I'm {profile.city || 'a candidate'} from {profile.education || 'your area'})</span>}
        </label>
        <textarea className="w-full p-3 border border-gray-300 rounded mb-4" rows="5" placeholder="Why are you a good fit for this role?" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)}></textarea>
        <button type="submit" className="w-full bg-green-600 text-white font-bold p-3 rounded hover:bg-green-700">Apply Now</button>
      </form>
    </div>
  );
}