import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Copy, Handshake, HeartHandshake, Search, Send, Sparkles, UserPlus } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api';
import {
  AnimatedWords,
  FadeInSection,
  MotionPicture,
  PageTransition,
} from '../../components/common/MotionPrimitives';
import ToastBanner from '../../components/common/ToastBanner';
import StatusBadge from '../../components/common/StatusBadge';

const TABS = [
  { id: 'volunteer', label: 'Volunteer Application', Icon: HeartHandshake },
  { id: 'membership', label: 'Membership Application', Icon: UserPlus },
  { id: 'partnership', label: 'Partnership Inquiry', Icon: Handshake },
  { id: 'track', label: 'Track Application', Icon: Search },
];

export default function GetInvolvedPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'volunteer';
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === initialTab) ? initialTab : 'volunteer'
  );

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab && TABS.some((t) => t.id === paramTab)) {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  const switchTab = (id) => {
    setActiveTab(id);
    setSearchParams({ tab: id });
    setSuccessResult(null);
    setErrorMsg('');
  };

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successResult, setSuccessResult] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const copyReference = (ref) => {
    if (!ref) return;
    navigator.clipboard?.writeText(ref).catch(() => {});
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2500);
  };

  const [volForm, setVolForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    location: '',
    age_group: '',
    area_of_interest: 'Green Energy',
    skills: '',
    availability: '',
    motivation: '',
    website_url: '',
  });

  const [memForm, setMemForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    location: '',
    occupation_or_organization: '',
    membership_type: 'individual',
    motivation: '',
    website_url: '',
  });

  const [prtForm, setPrtForm] = useState({
    organization_name: '',
    contact_person: '',
    email: '',
    phone: '',
    organization_type: '',
    partnership_area: 'Green Energy',
    proposal_summary: '',
    website_url: '',
  });

  const [trackRef, setTrackRef] = useState('');
  const [trackResult, setTrackResult] = useState(null);
  const [trackError, setTrackError] = useState('');
  const [tracking, setTracking] = useState(false);

  const submitForm = async (endpoint, payload, resetFn) => {
    setErrorMsg('');
    setSuccessResult(null);
    setSubmitting(true);
    try {
      const res = await api.post(endpoint, payload, { skipAuth: true });
      setSuccessResult(res.data);
      resetFn();
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Unable to submit form. Please check your entries.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    setTrackError('');
    setTrackResult(null);
    if (!trackRef.trim()) return;
    setTracking(true);
    try {
      const res = await api.get(`/communications/public/track/${encodeURIComponent(trackRef.trim())}/`, {
        skipAuth: true,
      });
      setTrackResult(res.data);
    } catch (err) {
      setTrackError(extractErrorMessage(err, 'Reference number not found.'));
    } finally {
      setTracking(false);
    }
  };

  return (
    <PageTransition>
      <section className="relative flex min-h-[50vh] items-center overflow-hidden bg-forest-950 py-20 text-white">
        <div className="absolute inset-0">
          <MotionPicture
            src="https://images.pexels.com/photos/8121702/pexels-photo-8121702.jpeg?auto=compress&cs=tinysrgb&w=1600"
            alt="Get involved with GEAF youth and community action"
            className="h-full w-full opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/80 to-forest-900/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent" />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-solar-400/40 bg-solar-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-solar-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Participate
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold sm:text-5xl lg:text-6xl">
              <AnimatedWords text="Get Involved With GEAF" trigger="mount" />
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-forest-100/90 sm:text-lg">
              Volunteer, become a member, or submit a partnership inquiry. No visitor account is required - you will receive a unique reference number upon submission.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <FadeInSection>
        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => switchTab(id)}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition sm:text-sm ${
                activeTab === id
                  ? 'border-forest-800 bg-forest-800 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-forest-900 hover:bg-forest-50'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>

        <div className="card-surface mt-6 p-6 sm:p-8">
          {errorMsg && (
            <div className="mb-5">
              <ToastBanner type="error" message={errorMsg} onClose={() => setErrorMsg('')} />
            </div>
          )}

          {successResult && (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
                <div className="flex-1">
                  <h3 className="font-display text-base font-bold">
                    Submitted to the Green Energy Access Foundation Team
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-sm">Your Reference Number:</span>
                    <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-sm font-extrabold text-forest-900 ring-1 ring-emerald-300">
                      {successResult.reference_number}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyReference(successResult.reference_number)}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copiedRef ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <div className="mt-3 rounded-xl bg-white/80 p-3 text-xs leading-relaxed text-emerald-950 ring-1 ring-emerald-200">
                    <p className="font-bold">Important: Please save this reference number.</p>
                    <p className="mt-1">
                      <strong>Where & how to use it:</strong> Open the <strong>Track Application</strong> tab on this page (<strong>Get Involved &gt; Track Application</strong>), enter your reference number, and click <strong>Check Status</strong> to view live updates from the Green Energy Access Foundation Team.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setTrackRef(successResult.reference_number);
                        switchTab('track');
                      }}
                      className="mt-2 inline-flex items-center gap-1 font-bold text-forest-800 underline"
                    >
                      Go to Track Application now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Volunteer Application */}
          {activeTab === 'volunteer' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitForm('/communications/public/volunteers/', volForm, () =>
                  setVolForm({
                    full_name: '',
                    email: '',
                    phone: '',
                    location: '',
                    age_group: '',
                    area_of_interest: 'Green Energy',
                    skills: '',
                    availability: '',
                    motivation: '',
                    website_url: '',
                  })
                );
              }}
              className="space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-forest-950">Volunteer Application</h2>
              <p className="text-sm text-slate-600">
                Contribute your time and skills to GEAF’s community energy, conservation, climate, and youth initiatives.
              </p>
              <input type="text" className="hidden" value={volForm.website_url} onChange={(e) => setVolForm({ ...volForm, website_url: e.target.value })} tabIndex={-1} autoComplete="off" />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input required className="input-field" value={volForm.full_name} onChange={(e) => setVolForm({ ...volForm, full_name: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address *</label>
                  <input required type="email" className="input-field" value={volForm.email} onChange={(e) => setVolForm({ ...volForm, email: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phone / WhatsApp *</label>
                  <input required className="input-field" value={volForm.phone} onChange={(e) => setVolForm({ ...volForm, phone: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Location (City / Region) *</label>
                  <input required className="input-field" value={volForm.location} onChange={(e) => setVolForm({ ...volForm, location: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Program Area of Interest *</label>
                  <select className="input-field" value={volForm.area_of_interest} onChange={(e) => setVolForm({ ...volForm, area_of_interest: e.target.value })}>
                    <option value="Green Energy">Green Energy</option>
                    <option value="Climate Change">Climate Change</option>
                    <option value="Environmental Conservation">Environmental Conservation</option>
                    <option value="Youth Empowerment">Youth Empowerment</option>
                    <option value="All Programs">All Programs</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Availability</label>
                  <input placeholder="e.g. Weekends, Part-time, Full-time" className="input-field" value={volForm.availability} onChange={(e) => setVolForm({ ...volForm, availability: e.target.value })} />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Relevant Skills & Experience</label>
                <textarea rows={2} className="input-field" value={volForm.skills} onChange={(e) => setVolForm({ ...volForm, skills: e.target.value })} />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Why do you want to volunteer with GEAF? *</label>
                <textarea required rows={4} className="input-field" value={volForm.motivation} onChange={(e) => setVolForm({ ...volForm, motivation: e.target.value })} />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit Volunteer Application'}
              </button>
            </form>
          )}

          {/* Membership Application */}
          {activeTab === 'membership' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitForm('/communications/public/memberships/', memForm, () =>
                  setMemForm({
                    full_name: '',
                    email: '',
                    phone: '',
                    location: '',
                    occupation_or_organization: '',
                    membership_type: 'individual',
                    motivation: '',
                    website_url: '',
                  })
                );
              }}
              className="space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-forest-950">Membership Application</h2>
              <p className="text-sm text-slate-600">
                Apply to join the Green Energy Access Foundation community as an active member.
              </p>
              <input type="text" className="hidden" value={memForm.website_url} onChange={(e) => setMemForm({ ...memForm, website_url: e.target.value })} tabIndex={-1} autoComplete="off" />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input required className="input-field" value={memForm.full_name} onChange={(e) => setMemForm({ ...memForm, full_name: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address *</label>
                  <input required type="email" className="input-field" value={memForm.email} onChange={(e) => setMemForm({ ...memForm, email: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phone / WhatsApp *</label>
                  <input required className="input-field" value={memForm.phone} onChange={(e) => setMemForm({ ...memForm, phone: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Location *</label>
                  <input required className="input-field" value={memForm.location} onChange={(e) => setMemForm({ ...memForm, location: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Membership Category *</label>
                  <select className="input-field" value={memForm.membership_type} onChange={(e) => setMemForm({ ...memForm, membership_type: e.target.value })}>
                    <option value="individual">Individual Member</option>
                    <option value="youth">Youth Member</option>
                    <option value="student">Student Member</option>
                    <option value="organizational">Organizational Member</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Occupation / Organization</label>
                  <input className="input-field" value={memForm.occupation_or_organization} onChange={(e) => setMemForm({ ...memForm, occupation_or_organization: e.target.value })} />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Motivation for Joining GEAF *</label>
                <textarea required rows={4} className="input-field" value={memForm.motivation} onChange={(e) => setMemForm({ ...memForm, motivation: e.target.value })} />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit Membership Application'}
              </button>
            </form>
          )}

          {/* Partnership Inquiry */}
          {activeTab === 'partnership' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitForm('/communications/public/partnerships/', prtForm, () =>
                  setPrtForm({
                    organization_name: '',
                    contact_person: '',
                    email: '',
                    phone: '',
                    organization_type: '',
                    partnership_area: 'Green Energy',
                    proposal_summary: '',
                    website_url: '',
                  })
                );
              }}
              className="space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-forest-950">Partnership Inquiry</h2>
              <p className="text-sm text-slate-600">
                Collaborate with GEAF on renewable energy, climate resilience, conservation, or youth empowerment initiatives.
              </p>
              <input type="text" className="hidden" value={prtForm.website_url} onChange={(e) => setPrtForm({ ...prtForm, website_url: e.target.value })} tabIndex={-1} autoComplete="off" />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Organization Name *</label>
                  <input required className="input-field" value={prtForm.organization_name} onChange={(e) => setPrtForm({ ...prtForm, organization_name: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Contact Person *</label>
                  <input required className="input-field" value={prtForm.contact_person} onChange={(e) => setPrtForm({ ...prtForm, contact_person: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address *</label>
                  <input required type="email" className="input-field" value={prtForm.email} onChange={(e) => setPrtForm({ ...prtForm, email: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number *</label>
                  <input required className="input-field" value={prtForm.phone} onChange={(e) => setPrtForm({ ...prtForm, phone: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Organization Type</label>
                  <input placeholder="e.g. NGO, Academic, Private Sector, Community Group" className="input-field" value={prtForm.organization_type} onChange={(e) => setPrtForm({ ...prtForm, organization_type: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Partnership Area *</label>
                  <select className="input-field" value={prtForm.partnership_area} onChange={(e) => setPrtForm({ ...prtForm, partnership_area: e.target.value })}>
                    <option value="Green Energy">Green Energy</option>
                    <option value="Climate Change">Climate Change</option>
                    <option value="Environmental Conservation">Environmental Conservation</option>
                    <option value="Youth Empowerment">Youth Empowerment</option>
                    <option value="Research & Capacity Building">Research & Capacity Building</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Partnership Proposal Summary *</label>
                <textarea required rows={4} className="input-field" value={prtForm.proposal_summary} onChange={(e) => setPrtForm({ ...prtForm, proposal_summary: e.target.value })} />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit Partnership Inquiry'}
              </button>
            </form>
          )}

          {/* Track Application */}
          {activeTab === 'track' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold text-forest-950">Track Your Submission</h2>
              <p className="text-sm text-slate-600">
                Enter your unique GEAF reference number (e.g., <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">GEAF-VOL-2027-XXXXXX</code>) to check its current review status.
              </p>
              <form onSubmit={handleTrack} className="flex flex-col gap-3 sm:flex-row">
                <input
                  required
                  value={trackRef}
                  onChange={(e) => setTrackRef(e.target.value)}
                  placeholder="Enter reference number..."
                  className="input-field flex-1 font-mono uppercase"
                />
                <button type="submit" disabled={tracking} className="btn-primary">
                  <Search className="h-4 w-4" />
                  {tracking ? 'Checking...' : 'Check Status'}
                </button>
              </form>
              {trackError && <ToastBanner type="error" message={trackError} />}
              {trackResult && (
                <div className="rounded-xl border border-forest-200 bg-forest-50 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-forest-950">
                      {trackResult.reference_number}
                    </span>
                    <StatusBadge status={trackResult.status} label={trackResult.status_display} />
                  </div>
                  <p className="mt-2 text-sm text-slate-700">
                    Type: <strong>{trackResult.application_type}</strong>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Submitted on: {new Date(trackResult.submitted_at).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
        </FadeInSection>
      </div>
    </PageTransition>
  );
}
