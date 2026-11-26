import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  PhoneCall,
  LocateFixed,
  Copy,
  Check,
  MessageSquare,
  Users,
  ShieldAlert,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import SosConfirmationModal from '../components/SosConfirmationModal';
import { useGeolocation } from '../hooks/useGeolocation';
import api from '../services/api';

export default function EmergencySosPage() {
  const { location, loading: geoLoading, error: geoError, requestCurrentLocation } = useGeolocation();

  const [contacts, setContacts] = useState([]);
  const [note, setNote] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [activating, setActivating] = useState(false);
  const [sosResult, setSosResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/contacts')
      .then((res) => setContacts(res.data.contacts || []))
      .catch(() => {});
  }, []);

  const handleConfirmSos = async () => {
    setActivating(true);
    setError('');
    try {
      const res = await api.post('/emergency/activate', {
        confirmed: true,
        latitude: location?.lat ?? null,
        longitude: location?.lng ?? null,
        note,
        use_sample_if_empty: true,
      });
      setSosResult(res.data);
      setModalOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setActivating(false);
    }
  };

  const handleCopyDraft = async () => {
    if (!sosResult?.prepared_alert_text) return;
    try {
      await navigator.clipboard.writeText(sosResult.prepared_alert_text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy automatically. You can manually select and copy the alert text.');
    }
  };

  return (
    <DashboardLayout
      title="Emergency SOS"
      subtitle="Quick access to emergency call actions and location-ready alert preparation"
    >
      <div className="space-y-6">
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Primary SOS Activation Card */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-pink-100 text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-pink-light text-brand-pink text-xs font-extrabold uppercase">
              <ShieldAlert className="h-4 w-4" />
              Confirmation Protected • Demo Mode
            </div>

            <div className="flex justify-center py-2">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="h-48 w-48 rounded-full bg-gradient-to-br from-brand-pink to-brand-pink-dark text-white shadow-2xl flex flex-col items-center justify-center gap-2 hover:scale-105 active:scale-95 transition sos-pulse focus:outline-none focus:ring-4 focus:ring-brand-pink/40"
              >
                <AlertOctagon className="h-12 w-12" />
                <span className="text-2xl font-extrabold tracking-wide">SOS</span>
                <span className="text-[11px] font-semibold uppercase tracking-wider opacity-90">
                  Tap to Prepare Alert
                </span>
              </button>
            </div>

            <div className="text-left space-y-3">
              <label className="block text-xs font-bold text-brand-purple uppercase">
                Optional Note for Alert Draft
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Walking near Central Station, please check in."
                className="w-full px-4 py-2.5 rounded-xl border border-purple-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink/40"
              />

              <div className="rounded-2xl bg-brand-lavender p-4 border border-purple-100 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-bold text-brand-purple">Current Coordinates</p>
                  <p className="text-slate-600 mt-0.5">
                    {location
                      ? `${location.lat}, ${location.lng} (±${location.accuracy}m)`
                      : 'Location not captured yet'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => requestCurrentLocation().catch(() => {})}
                  disabled={geoLoading}
                  className="px-3.5 py-2 rounded-xl bg-white border border-purple-200 text-brand-purple text-xs font-bold hover:bg-brand-purple-light inline-flex items-center gap-1.5"
                >
                  <LocateFixed className="h-3.5 w-3.5 text-brand-pink" />
                  {geoLoading ? 'Fetching...' : 'Get Location'}
                </button>
              </div>
              {geoError && <p className="text-xs text-amber-700">{geoError}</p>}
              {error && <p className="text-xs text-red-600">{error}</p>}
            </div>
          </div>

          {/* Contacts & Emergency Call Panel */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-card border border-purple-100 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-brand-purple" />
                  <h2 className="text-base font-extrabold text-brand-purple">
                    Registered Emergency Contacts
                  </h2>
                </div>
                <Link to="/trusted-contacts" className="text-xs font-bold text-brand-pink hover:underline">
                  Edit Contacts
                </Link>
              </div>

              {contacts.length === 0 ? (
                <div className="rounded-2xl bg-brand-lavender p-4 text-xs text-slate-600 space-y-2">
                  <p>
                    You have no saved trusted contacts yet. When SOS is prepared, clearly labeled sample
                    demonstration contacts will be used unless you add your own.
                  </p>
                  <Link
                    to="/trusted-contacts"
                    className="inline-block font-bold text-brand-purple underline"
                  >
                    Add your trusted contacts →
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {contacts.map((c) => (
                    <div
                      key={c.contact_id}
                      className="flex items-center justify-between p-3.5 rounded-2xl bg-brand-lavender border border-purple-100"
                    >
                      <div>
                        <p className="text-sm font-bold text-brand-purple">{c.contact_name}</p>
                        <p className="text-xs text-slate-500">
                          {c.relationship} • {c.phone_number}
                        </p>
                      </div>
                      <a
                        href={`tel:${c.phone_number}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-purple text-white text-xs font-bold hover:bg-brand-purple-dark transition"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        Call
                      </a>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-purple-50 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">Direct Public Emergency Helpline:</p>
                <a
                  href="tel:112"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-extrabold hover:bg-red-700 transition"
                >
                  <PhoneCall className="h-4 w-4" />
                  Initiate Emergency Call (112)
                </a>
              </div>
            </div>

            {/* Prepared SOS Output */}
            {sosResult && (
              <div className="bg-white rounded-3xl p-6 shadow-card border-2 border-brand-pink space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-brand-purple">
                    Prepared Emergency Alert Draft
                  </h3>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                    Simulated (Not Sent Externally)
                  </span>
                </div>

                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  {sosResult.disclaimer}
                </p>

                <pre className="whitespace-pre-wrap text-xs bg-brand-lavender p-4 rounded-2xl border border-purple-100 text-brand-charcoal font-mono">
                  {sosResult.prepared_alert_text}
                </pre>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopyDraft}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-purple text-white text-xs font-bold hover:bg-brand-purple-dark transition"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied Alert Text' : 'Copy Alert Message'}
                  </button>

                  {sosResult.contacts_prepared?.[0] && (
                    <a
                      href={`sms:${sosResult.contacts_prepared[0].phone_number}?body=${encodeURIComponent(
                        sosResult.prepared_alert_text
                      )}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-pink text-white text-xs font-bold hover:bg-brand-pink-dark transition"
                    >
                      <MessageSquare className="h-4 w-4" />
                      Open SMS App with Draft
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <SosConfirmationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmSos}
        loading={activating}
        location={location}
        contactsCount={contacts.length}
      />
    </DashboardLayout>
  );
}
