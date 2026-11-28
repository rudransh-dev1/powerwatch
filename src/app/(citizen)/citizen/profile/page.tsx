'use client';

import { useEffect, useState } from 'react';
import { MapPin, CheckCircle2 } from 'lucide-react';
import {
  SERVICE_AREAS,
  getCurrentCitizenProfile,
  saveCitizenProfile,
  type CitizenProfile,
} from '@/lib/local-store';
import {
  fetchAllComplaints,
  fetchCitizenByEmail,
  upsertCitizenProfile,
} from '@/lib/supabase/db';

export default function ProfilePage() {
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [name, setName] = useState('');
  const [area, setArea] = useState<string>(SERVICE_AREAS[0]);
  const [location, setLocation] = useState('');
  const [locationType, setLocationType] = useState<'city' | 'village'>('city');
  const [savedMsg, setSavedMsg] = useState(false);
  const [reportCounts, setReportCounts] = useState({ total: 0, resolved: 0 });

  useEffect(() => {
    const load = async () => {
      const localP = getCurrentCitizenProfile();
      if (localP?.email) {
        const dbP = await fetchCitizenByEmail(localP.email);
        const p = dbP || localP;
        setProfile(p);
        setName(p.name);
        setArea(p.area || SERVICE_AREAS[0]);
        setLocation(p.location);
        setLocationType(p.locationType);

        const all = await fetchAllComplaints();
        const mine = all.filter(
          (c) => c.reporterEmail.toLowerCase() === p.email.toLowerCase()
        );
        setReportCounts({
          total: mine.length,
          resolved: mine.filter((c) => c.status === 'resolved').length,
        });
      }
    };
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const updated: CitizenProfile = {
      ...profile,
      name: name.trim() || profile.name,
      area,
      location: location.trim() || profile.location,
      locationType,
    };
    await upsertCitizenProfile(updated);
    saveCitizenProfile(updated);
    setProfile(updated);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-[#111827]">My Profile</h1>

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-[#E2E5E9] p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 bg-[#111827] rounded-full flex items-center justify-center text-white text-xl font-bold">
            {(name || 'C').charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-base font-bold text-[#111827]">{name || 'Citizen'}</h2>
            <p className="text-xs text-[#525866]">{profile?.email || 'Not signed in'}</p>
            <p className="inline-flex items-center gap-1 text-xs text-[#D97706] font-medium mt-1">
              <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} />
              {area}{location ? ` — ${location}` : ''} • <span className="font-mono tabular-nums">{profile?.points ?? 0} pts</span>
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E2E5E9] focus:outline-none focus:border-[#D97706]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1">City / Service Area</label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E2E5E9] bg-white focus:outline-none focus:border-[#D97706]"
            >
              {SERVICE_AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1">Locality Type</label>
            <select
              value={locationType}
              onChange={(e) => setLocationType(e.target.value as 'city' | 'village')}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E2E5E9] bg-white focus:outline-none focus:border-[#D97706]"
            >
              <option value="city">City / Urban</option>
              <option value="village">Village / Rural</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1">Street / Village</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E2E5E9] focus:outline-none focus:border-[#D97706]"
            />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2 bg-[#111827] hover:bg-[#1F2937] text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            Save Changes
          </button>
          {savedMsg && (
            <span className="inline-flex items-center gap-1 text-xs text-[#059669] font-medium">
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
              Profile updated
            </span>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl border border-[#E2E5E9] p-6">
        <h3 className="text-sm font-bold text-[#111827] mb-4">Account Stats</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#111827]">{reportCounts.total}</p>
            <p className="text-xs text-[#525866]">My Reports</p>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#059669]">{reportCounts.resolved}</p>
            <p className="text-xs text-[#525866]">Resolved</p>
          </div>
          <div>
            <p className="text-2xl font-bold font-mono tabular-nums text-[#D97706]">{profile?.points ?? 0}</p>
            <p className="text-xs text-[#525866]">Points Earned</p>
          </div>
        </div>
      </div>
    </div>
  );
}
