'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  AlertTriangle,
  CheckCircle2,
  ThumbsUp,
  UserCheck,
  Upload,
} from 'lucide-react';
import {
  AREA_PLACES,
  SERVICE_AREAS,
  getCurrentCitizenProfile,
  saveCitizenProfile,
  type CitizenProfile,
  type DeptAccount,
  type LocalComplaint,
} from '@/lib/local-store';
import {
  fetchAllComplaints,
  findApprovedOfficerForArea,
  insertComplaint,
  toggleAffectedComplaintDb,
} from '@/lib/supabase/db';

const CATEGORIES = [
  { value: 'Power Outage', label: 'Power Outage', desc: 'Complete or partial loss of supply' },
  { value: 'Voltage Fluctuation', label: 'Voltage Fluctuation', desc: 'High/low voltage issues' },
  { value: 'Street Light', label: 'Street Light', desc: 'Light off or flickering' },
  { value: 'Transformer', label: 'Transformer', desc: 'Sparking, noise, or fault' },
  { value: 'Wiring Issue', label: 'Wiring Issue', desc: 'Exposed wires or fallen pole' },
  { value: 'Other', label: 'Other', desc: 'Other electrical issue' },
];

export default function ReportPage() {
  const [profile, setProfile] = useState<CitizenProfile | null>(null);
  const [form, setForm] = useState({
    title: '',
    category: 'Power Outage',
    severity: 'critical' as 'critical' | 'moderate' | 'minor',
    locationType: 'city' as 'city' | 'village',
    area: SERVICE_AREAS[0] as string,
    place: AREA_PLACES[SERVICE_AREAS[0]][0],
    customPlace: '',
    description: '',
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [matchingAreaReports, setMatchingAreaReports] = useState<LocalComplaint[]>([]);
  const [areaOfficer, setAreaOfficer] = useState<DeptAccount | null>(null);
  const [joinedMessage, setJoinedMessage] = useState<string | null>(null);

  useEffect(() => {
    const p = getCurrentCitizenProfile();
    if (p) {
      const userArea = p.area || SERVICE_AREAS[0];
      const places = AREA_PLACES[userArea] || ['Other'];
      const matchesPreset = places.includes(p.location);
      setProfile(p);
      setForm((prev) => ({
        ...prev,
        area: userArea,
        place: matchesPreset ? p.location : 'Other',
        customPlace: matchesPreset ? '' : p.location,
        locationType: p.locationType || 'city',
      }));
    }
  }, []);

  useEffect(() => {
    const loadArea = async () => {
      const all = await fetchAllComplaints();
      const activeInArea = all.filter(
        (c) => c.status !== 'resolved' && c.area?.toLowerCase() === form.area.toLowerCase()
      );
      setMatchingAreaReports(activeInArea);
      setAreaOfficer(await findApprovedOfficerForArea(form.area));
    };
    loadArea();
  }, [form.area]);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleJoinReport = async (complaintId: string) => {
    if (!profile) return;
    const res = await toggleAffectedComplaintDb(complaintId, profile.email);
    if (res.profile) {
      setProfile(res.profile);
      saveCitizenProfile({ ...res.profile, password: profile.password });
    }
    const all = await fetchAllComplaints();
    setMatchingAreaReports(
      all.filter(
        (c) => c.status !== 'resolved' && c.area?.toLowerCase() === form.area.toLowerCase()
      )
    );
    setJoinedMessage(
      res.addedLike
        ? 'Confirmed "I\'m Also Affected". +5 points will be awarded once resolved.'
        : 'Updated affected confirmation.'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const newId = 'PW-' + Math.floor(1000 + Math.random() * 9000);
    const slaHours =
      form.severity === 'minor'
        ? 48
        : form.locationType === 'city'
        ? form.severity === 'critical' ? 6 : 12
        : form.severity === 'critical' ? 12 : 24;

    const resolvedPlace =
      form.place === 'Other' ? form.customPlace.trim() || 'Other Locality' : form.place;

    const now = new Date();
    const newComplaint: LocalComplaint = {
      id: newId,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      severity: form.severity,
      status: 'pending',
      locationType: form.locationType,
      area: form.area,
      location: resolvedPlace,
      reporterName: profile?.name || 'Citizen',
      reporterEmail: profile?.email || 'citizen@gmail.com',
      affectedCount: 1,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      slaDeadline: new Date(now.getTime() + slaHours * 3600000).toISOString(),
      photoUrl: photoPreview,
    };

    await insertComplaint(newComplaint);

    setLoading(false);
    setSubmittedId(newId);
  };

  if (submittedId) {
    return (
      <div className="max-w-lg mx-auto text-center py-14 bg-white rounded-xl border border-[#E2E5E9] p-8">
        <div className="w-12 h-12 bg-[#059669]/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-6 h-6 text-[#059669]" strokeWidth={1.75} />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#111827] mb-1">Complaint Registered</h1>
        <p className="text-xs text-[#525866] mb-2">Tracking ID</p>
        <p className="text-2xl font-mono font-bold text-[#D97706] mb-3">#{submittedId}</p>
        <p className="text-xs font-medium text-[#525866] mb-2">
          +25 Reward Points will be credited once the department resolves this complaint.
        </p>
        <p className="text-xs text-[#525866] mb-6">
          Routed to {areaOfficer ? `${areaOfficer.fullName} (${areaOfficer.departmentName} — ${form.area})` : `${form.area} Department Queue`}.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/citizen/dashboard" className="px-5 py-2.5 bg-[#111827] text-white rounded-lg text-sm font-semibold">
            Go to Dashboard
          </Link>
          <button
            onClick={() => {
              setSubmittedId(null);
              setForm((prev) => ({ ...prev, title: '', description: '' }));
              setPhotoPreview(null);
            }}
            className="px-5 py-2.5 border border-[#E2E5E9] rounded-lg text-sm font-medium text-[#111827] cursor-pointer"
          >
            Report Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111827]">Report an Outage</h1>
        <p className="text-sm text-[#525866] mt-1">
          Reports are routed directly to the verified electricity officer for your area.
        </p>
      </div>

      {/* Area Responsible Officer Indicator */}
      <div className="bg-white rounded-xl border border-[#E2E5E9] p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <UserCheck className="w-4 h-4 text-[#D97706]" strokeWidth={1.75} />
          <span className="text-[#525866]">
            Responsible Officer for <strong className="text-[#111827]">{form.area}</strong>:
          </span>
        </div>
        <span className="text-xs font-semibold text-[#111827]">
          {areaOfficer
            ? `${areaOfficer.fullName} (${areaOfficer.departmentName})`
            : 'Pending Area Officer Assignment'}
        </span>
      </div>

      {/* Same-Area Already Reported Alert */}
      {matchingAreaReports.length > 0 && (
        <div className="bg-white border border-[#E2E5E9] border-l-[3px] border-l-[#D97706] rounded-xl p-5 space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <h2 className="font-bold text-[#111827] text-sm">
                Active Outage Already Reported in {form.area}
              </h2>
              <p className="text-xs text-[#525866] mt-0.5">
                Confirm &ldquo;I&apos;m Also Affected&rdquo; on an existing report instead of filing a duplicate.
              </p>
            </div>
          </div>

          {joinedMessage && (
            <div className="p-2.5 bg-[#059669]/10 text-[#059669] rounded-lg text-xs font-medium">
              {joinedMessage}
            </div>
          )}

          <div className="space-y-2">
            {matchingAreaReports.map((r) => {
              const isLiked = profile?.likedComplaintIds.includes(r.id) ?? false;
              return (
                <div key={r.id} className="bg-[#F8F9FA] rounded-lg p-3.5 border border-[#E2E5E9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono font-bold text-[#D97706]">
                      #{r.id} • <span className="uppercase">{r.status.replace('_', ' ')}</span>
                    </p>
                    <p className="text-sm font-semibold text-[#111827]">{r.title}</p>
                    <p className="text-xs text-[#525866]">By {r.reporterName} • {r.location}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleJoinReport(r.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer border font-mono tabular-nums ${
                      isLiked
                        ? 'bg-[#111827] text-white border-[#111827]'
                        : 'bg-white text-[#111827] border-[#E2E5E9] hover:bg-gray-100'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {isLiked ? "I'm Affected" : "I'm Also Affected"} ({r.affectedCount})
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 bg-white rounded-xl border border-[#E2E5E9] p-6">
        <div>
          <label className="block text-xs font-medium text-[#111827] mb-1.5">Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Complete power outage in Sector 15"
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E5E9] focus:outline-none focus:border-[#D97706]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#111827] mb-2">Category *</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setForm({ ...form, category: cat.value })}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  form.category === cat.value
                    ? 'border-[#D97706] bg-[#D97706]/5'
                    : 'border-[#E2E5E9] hover:bg-[#F8F9FA]'
                }`}
              >
                <Zap className={`w-4 h-4 mb-1.5 ${form.category === cat.value ? 'text-[#D97706]' : 'text-[#525866]'}`} strokeWidth={1.75} />
                <p className="text-xs font-semibold text-[#111827]">{cat.label}</p>
                <p className="text-[11px] text-[#525866] mt-0.5">{cat.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#111827] mb-2">Severity *</label>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { value: 'critical', label: 'Critical', desc: 'Dangerous / Full outage' },
              { value: 'moderate', label: 'Moderate', desc: 'Partial / Fluctuating' },
              { value: 'minor', label: 'Minor', desc: 'Street light / Low impact' },
            ].map((sev) => (
              <button
                key={sev.value}
                type="button"
                onClick={() => setForm({ ...form, severity: sev.value as 'critical' | 'moderate' | 'minor' })}
                className={`p-3 rounded-lg border text-center transition-colors cursor-pointer ${
                  form.severity === sev.value
                    ? 'border-[#111827] bg-[#111827] text-white'
                    : 'border-[#E2E5E9] text-[#111827] hover:bg-[#F8F9FA]'
                }`}
              >
                <p className="text-xs font-bold">{sev.label}</p>
                <p className={`text-[11px] mt-0.5 ${form.severity === sev.value ? 'text-gray-300' : 'text-[#525866]'}`}>
                  {sev.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1.5">City / Service Area *</label>
            <select
              value={form.area}
              onChange={(e) => {
                const nextArea = e.target.value;
                const nextPlaces = AREA_PLACES[nextArea] || ['Other'];
                setForm({ ...form, area: nextArea, place: nextPlaces[0], customPlace: '' });
              }}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E5E9] bg-white focus:outline-none focus:border-[#D97706]"
            >
              {SERVICE_AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1.5">Locality Type *</label>
            <select
              value={form.locationType}
              onChange={(e) => setForm({ ...form, locationType: e.target.value as 'city' | 'village' })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E5E9] bg-white focus:outline-none focus:border-[#D97706]"
            >
              <option value="city">City / Urban (SLA: 6–12h)</option>
              <option value="village">Village / Rural (SLA: 12–24h)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#111827] mb-1.5">
            Place / Locality in {form.area} *
          </label>
          <select
            value={form.place}
            onChange={(e) => setForm({ ...form, place: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E5E9] bg-white focus:outline-none focus:border-[#D97706]"
          >
            {(AREA_PLACES[form.area] || ['Other']).map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {form.place === 'Other' && (
          <div>
            <label className="block text-xs font-medium text-[#111827] mb-1.5">
              Specify Village / Street / Landmark *
            </label>
            <input
              type="text"
              required
              value={form.customPlace}
              onChange={(e) => setForm({ ...form, customPlace: e.target.value })}
              placeholder={`Enter locality or village in ${form.area}`}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E5E9] focus:outline-none focus:border-[#D97706]"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#111827] mb-1.5">Description *</label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the issue..."
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E5E9] focus:outline-none focus:border-[#D97706]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#111827] mb-1.5">Photo Proof (Optional)</label>
          <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8F9FA] text-xs text-[#525866] cursor-pointer hover:bg-gray-100">
            <Upload className="w-4 h-4" strokeWidth={1.75} />
            <span>{photoPreview ? 'Photo attached (click to change)' : 'Attach outage photo'}</span>
            <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          </label>
          {photoPreview && (
            <img src={photoPreview} alt="Outage preview" className="mt-3 max-h-40 rounded-lg border border-[#E2E5E9]" />
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-[#111827] hover:bg-[#1F2937] disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
        >
          {loading ? 'Submitting Report...' : 'Submit Outage Report'}
        </button>
      </form>
    </div>
  );
}
