import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';

export default function OfferMarquee() {
  const [text, setText] = useState('');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosClient.get('/settings');
        const d = res.data || {};
        setText(d.offerBannerText || '');
        setEnabled(!!d.offerBannerEnabled);
      } catch {
        // silently ignore — settings may not be loaded yet
      }
    };
    load();
  }, []);

  if (!enabled || !text || !text.trim()) return null;

  return (
    <div className="w-full overflow-hidden bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 text-white py-1.5 border-b border-violet-700 relative">
      <div className="flex whitespace-nowrap animate-marquee">
        {/* Duplicate text twice to create infinite scroll */}
        <span className="mx-8 text-xs font-bold tracking-wide">
          🎉 {text} 🎉 {text} 🎉 {text}
        </span>
        <span className="mx-8 text-xs font-bold tracking-wide">
          🎉 {text} 🎉 {text} 🎉 {text}
        </span>
      </div>
    </div>
  );
}