import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Radio, LocateFixed, Square, Play, Users, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LeafletMapView from '../components/LeafletMapView';
import { useGeolocation } from '../hooks/useGeolocation';
import api from '../services/api';

export default function LiveLocationPage() {
  const {
    location,
    setLocation,
    permissionStatus,
    error: geoError,
    loading: geoLoading,
    requestCurrentLocation,
    startWatching,
    stopWatching,
  } = useGeolocation();

  const [contacts, setContacts] = useState([]);
  const [selectedContactIds, setSelectedContactIds] = useState([]);
  const [optInConsent, setOptInConsent] = useState(false);
  const [sharingActive, setSharingActive] = useState(false);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [contactsRes, statusRes] = await Promise.all([
          api.get('/contacts'),
          api.get('/location/status'),
        ]);
        if (!active) return;

        const loadedContacts = contactsRes.data.contacts || [];
        setContacts(loadedContacts);

        const session = statusRes.data.session;
        if (session) {
          setSessionInfo(session);
          if (session.sharing_status === 'active') {
            setSharingActive(true);
            setOptInConsent(true);
            if (Array.isArray(session.shared_with_contacts)) {
              setSelectedContactIds(session.shared_with_contacts);
            }
            if (session.latitude && session.longitude) {
              setLocation({
                lat: Number(session.latitude),
                lng: Number(session.longitude),
                accuracy: 25,
              });
            }
          }
        }
      } catch {
        // Ignore non-critical startup errors
      }
    }
    init();
    return () => {
      active = false;
      stopWatching();
    };
  }, [setLocation, stopWatching]);

  const toggleContact = (contactId) => {
    setSelectedContactIds((prev) =>
      prev.includes(contactId) ? prev.filter((id) => id !== contactId) : [...prev, contactId]
    );
  };

  const handleStartSharing = async () => {
    setError('');
    setStatusMessage('');

    if (!optInConsent) {
      setError('Please confirm opt-in consent before starting live location sharing.');
      return;
    }

    setSubmitting(true);
    try {
      const coords = location || (await requestCurrentLocation());
      const res = await api.post('/location/start', {
        opt_in_consent: true,
        latitude: coords.lat,
        longitude: coords.lng,
        contact_ids: selectedContactIds,
      });
      setSessionInfo(res.data.session);
      setSharingActive(true);
      setStatusMessage('Live location sharing is now active while this application remains open.');

      startWatching(async (updatedCoords) => {
        try {
          const upd = await api.post('/location/update', {
            latitude: updatedCoords.lat,
            longitude: updatedCoords.lng,
          });
          setSessionInfo(upd.data.session);
        } catch {
          // Keep local watch active even if one update drops
        }
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStopSharing = async () => {
    setSubmitting(true);
    setError('');
    try {
      stopWatching();
      const res = await api.post('/location/stop');
      setSessionInfo(res.data.session);
      setSharingActive(false);
      setStatusMessage('Live location sharing has been stopped.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Live Location Sharing"
      subtitle="Opt-in live coordinate sharing with your selected trusted contacts"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Controls Panel */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-card border border-purple-100 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio
                className={`h-5 w-5 ${sharingActive ? 'text-emerald-600 animate-pulse' : 'text-slate-400'}`}
              />
              <h2 className="text-base font-extrabold text-brand-purple">Sharing Status</h2>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                sharingActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {sharingActive ? 'ACTIVE' : 'STOPPED'}
            </span>
          </div>

          <div className="rounded-2xl bg-brand-lavender p-4 border border-purple-100 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-brand-purple">Browser Permission:</span>
              <span className="capitalize font-semibold text-slate-700">{permissionStatus}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-brand-purple">Coordinates:</span>
              <span className="text-slate-700">
                {location ? `${location.lat}, ${location.lng}` : 'Not captured yet'}
              </span>
            </div>
            {sessionInfo?.updated_at && (
              <div className="flex items-center justify-between">
                <span className="font-bold text-brand-purple">Last Update:</span>
                <span className="text-slate-700">
                  {new Date(sessionInfo.updated_at).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => requestCurrentLocation().catch(() => {})}
            disabled={geoLoading}
            className="w-full py-2.5 rounded-xl border border-purple-200 text-brand-purple text-xs font-bold hover:bg-brand-purple-light transition inline-flex items-center justify-center gap-2"
          >
            <LocateFixed className="h-4 w-4 text-brand-pink" />
            {geoLoading ? 'Requesting Browser Location...' : 'Request / Refresh Current Location'}
          </button>

          {/* Select Trusted Contacts */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-brand-purple uppercase flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                Select Trusted Contacts
              </label>
              <Link to="/trusted-contacts" className="text-xs font-bold text-brand-pink hover:underline">
                Manage
              </Link>
            </div>

            {contacts.length === 0 ? (
              <p className="text-xs text-slate-500 bg-brand-lavender p-3 rounded-xl">
                No trusted contacts saved yet. Add contacts in Trusted Contacts to select recipients.
              </p>
            ) : (
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {contacts.map((c) => (
                  <label
                    key={c.contact_id}
                    className="flex items-center justify-between p-3 rounded-xl bg-brand-lavender border border-purple-100 cursor-pointer text-xs"
                  >
                    <div>
                      <p className="font-bold text-brand-purple">{c.contact_name}</p>
                      <p className="text-slate-500">
                        {c.relationship} • {c.phone_number}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedContactIds.includes(c.contact_id)}
                      onChange={() => toggleContact(c.contact_id)}
                      className="h-4 w-4 accent-brand-pink"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Opt-in consent */}
          <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-purple-50 border border-purple-100 cursor-pointer text-xs text-slate-700">
            <input
              type="checkbox"
              checked={optInConsent}
              onChange={(e) => setOptInConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-brand-purple"
            />
            <span>
              I opt in to share my browser location coordinates with selected contacts while SheRoute is open.
              I can stop sharing anytime.
            </span>
          </label>

          {(error || geoError) && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
              {error || geoError}
            </div>
          )}
          {statusMessage && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-semibold text-emerald-700 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              {statusMessage}
            </div>
          )}

          {!sharingActive ? (
            <button
              type="button"
              onClick={handleStartSharing}
              disabled={submitting}
              className="w-full py-3 rounded-2xl bg-brand-purple text-white text-sm font-extrabold hover:bg-brand-purple-dark transition shadow-md inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Play className="h-4 w-4" />
              {submitting ? 'Starting...' : 'Start Live Location Sharing'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopSharing}
              disabled={submitting}
              className="w-full py-3 rounded-2xl bg-brand-pink text-white text-sm font-extrabold hover:bg-brand-pink-dark transition shadow-md inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Square className="h-4 w-4" />
              {submitting ? 'Stopping...' : 'Stop Location Sharing'}
            </button>
          )}
        </div>

        {/* Map Display */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-card border border-purple-100 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-brand-purple">Live Location Map</h2>
            <p className="text-xs text-slate-500">
              Updates automatically from your browser geolocation while the session is active and open
            </p>
          </div>
          <LeafletMapView
            center={location ? [location.lat, location.lng] : [28.6315, 77.2167]}
            userLocation={location}
            heightClass="h-[460px]"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
