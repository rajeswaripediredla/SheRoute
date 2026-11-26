import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Search,
  AlertOctagon,
  Users,
  Clock,
  Navigation,
  Radio,
  ArrowRight,
  LocateFixed,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LeafletMapView from '../components/LeafletMapView';
import { useAuth } from '../services/authContext';
import { useGeolocation } from '../hooks/useGeolocation';
import api from '../services/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { location, error: geoError, loading: geoLoading, requestCurrentLocation } = useGeolocation();

  const [destinationQuery, setDestinationQuery] = useState('');
  const [routePreference, setRoutePreference] = useState('safety');
  const [contacts, setContacts] = useState([]);
  const [journeys, setJourneys] = useState([]);
  const [locationSession, setLocationSession] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadDashboard() {
      try {
        const [contactsRes, historyRes, locRes] = await Promise.all([
          api.get('/contacts'),
          api.get('/routes/history'),
          api.get('/location/status'),
        ]);
        if (!mounted) return;
        setContacts(contactsRes.data.contacts || []);
        setJourneys(historyRes.data.journeys || []);
        setLocationSession(locRes.data.session || null);
      } catch {
        // Handled cleanly via empty states
      } finally {
        if (mounted) setLoadingData(false);
      }
    }
    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const handleQuickRouteSearch = (e) => {
    e.preventDefault();
    if (!destinationQuery.trim()) return;
    navigate('/route-finder', {
      state: {
        presetDestination: destinationQuery.trim(),
        presetStartCoords: location,
        presetPreference: routePreference,
      },
    });
  };

  return (
    <DashboardLayout
      title={`Welcome, ${user?.full_name || 'Traveler'}`}
      subtitle="Plan safer-informed routes, review trusted contacts, and access emergency support."
    >
      <div className="space-y-6">
        {/* Top Row: Quick Search & Emergency SOS Card */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 shadow-card border border-purple-100 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-brand-purple">Quick Route Search</h2>
                <p className="text-xs text-slate-500">
                  Enter a destination to jump directly into safety-aware route comparison
                </p>
              </div>
              <button
                type="button"
                onClick={() => requestCurrentLocation().catch(() => {})}
                disabled={geoLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-purple-light text-brand-purple text-xs font-bold hover:bg-purple-100 transition"
              >
                <LocateFixed className="h-4 w-4 text-brand-pink" />
                {geoLoading ? 'Detecting GPS...' : 'Detect Current Location'}
              </button>
            </div>

            <form onSubmit={handleQuickRouteSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={destinationQuery}
                  onChange={(e) => setDestinationQuery(e.target.value)}
                  placeholder="Where are you heading? (e.g., University Campus, Market Square)"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-purple-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink/40 focus:border-brand-purple"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-2xl bg-brand-purple text-white text-sm font-bold hover:bg-brand-purple-dark transition inline-flex items-center justify-center gap-2 shrink-0"
              >
                Find Routes
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="inline-flex items-center gap-2 text-xs">
                <span className="font-bold text-brand-purple">Route Priority:</span>
                <button
                  type="button"
                  onClick={() => setRoutePreference('safety')}
                  className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1 transition ${
                    routePreference === 'safety'
                      ? 'bg-brand-purple text-white'
                      : 'bg-brand-lavender text-slate-600 hover:text-brand-purple'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Safety Route
                </button>
                <button
                  type="button"
                  onClick={() => setRoutePreference('fastest')}
                  className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1 transition ${
                    routePreference === 'fastest'
                      ? 'bg-brand-pink text-white'
                      : 'bg-brand-lavender text-slate-600 hover:text-brand-pink'
                  }`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  Fastest Route
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
              <div className="inline-flex items-center gap-1.5 text-slate-600">
                <MapPin className="h-4 w-4 text-brand-pink" />
                <span className="font-semibold text-brand-purple">Current Location:</span>
                {location ? (
                  <span>
                    {location.lat}, {location.lng} (±{location.accuracy}m)
                  </span>
                ) : (
                  <span className="text-slate-400">Not shared yet (click Detect Current Location)</span>
                )}
              </div>
              {geoError && <span className="text-amber-700 font-medium">{geoError}</span>}
            </div>
          </div>

          {/* Emergency SOS & Live Status */}
          <div className="lg:col-span-4 bg-gradient-to-br from-brand-purple to-brand-purple-dark text-white rounded-3xl p-6 shadow-soft flex flex-col justify-between gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
                <Radio className="h-3.5 w-3.5 text-brand-pink" />
                Live Sharing:{' '}
                {locationSession?.sharing_status === 'active' ? 'Active' : 'Stopped'}
              </span>
              <h2 className="text-xl font-extrabold mt-3">Need Immediate Help?</h2>
              <p className="text-xs text-purple-100 mt-1 leading-relaxed">
                Open Emergency SOS to prepare an alert draft with your coordinates for trusted contacts.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <Link
                to="/emergency-sos"
                className="w-full py-3.5 rounded-2xl bg-brand-pink hover:bg-brand-pink-dark text-white font-extrabold text-sm text-center shadow-lg transition flex items-center justify-center gap-2 sos-pulse"
              >
                <AlertOctagon className="h-5 w-5" />
                Open Emergency SOS
              </Link>
              <Link
                to="/live-location"
                className="w-full py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs text-center transition"
              >
                Manage Live Location Sharing
              </Link>
            </div>
          </div>
        </div>

        {/* Middle Row: Map Preview & Trusted Contacts */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-card border border-purple-100 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-brand-purple">Interactive Map Preview</h2>
                <p className="text-xs text-slate-500">Powered by Leaflet & OpenStreetMap</p>
              </div>
              <Link
                to="/route-finder"
                className="text-xs font-bold text-brand-pink hover:underline inline-flex items-center gap-1"
              >
                Full Route Finder <Navigation className="h-3.5 w-3.5" />
              </Link>
            </div>
            <LeafletMapView userLocation={location} heightClass="h-[300px]" />
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-card border border-purple-100 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-brand-purple" />
                  <h2 className="text-base font-extrabold text-brand-purple">Trusted Contacts</h2>
                </div>
                <Link to="/trusted-contacts" className="text-xs font-bold text-brand-pink hover:underline">
                  Manage
                </Link>
              </div>

              {loadingData ? (
                <p className="text-sm text-slate-400">Loading contacts...</p>
              ) : contacts.length === 0 ? (
                <div className="rounded-2xl bg-brand-lavender p-5 text-center space-y-2 border border-purple-100">
                  <p className="text-sm font-semibold text-brand-purple">No trusted contacts added yet</p>
                  <p className="text-xs text-slate-500">
                    Add family or friends so they appear in your SOS and live location sharing workflows.
                  </p>
                  <Link
                    to="/trusted-contacts"
                    className="inline-block mt-2 px-4 py-2 rounded-xl bg-brand-purple text-white text-xs font-bold"
                  >
                    Add Trusted Contact
                  </Link>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {contacts.slice(0, 4).map((contact) => (
                    <li
                      key={contact.contact_id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-brand-lavender border border-purple-100"
                    >
                      <div>
                        <p className="text-sm font-bold text-brand-purple">{contact.contact_name}</p>
                        <p className="text-xs text-slate-500">
                          {contact.relationship} • {contact.phone_number}
                        </p>
                      </div>
                      <a
                        href={`tel:${contact.phone_number}`}
                        className="px-3 py-1.5 rounded-xl bg-white text-brand-purple text-xs font-bold border border-purple-200 hover:bg-brand-purple-light"
                      >
                        Call
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Link
              to="/safety-comparison"
              className="mt-4 w-full py-2.5 rounded-xl bg-brand-purple-light text-brand-purple text-xs font-bold text-center hover:bg-purple-100 transition"
            >
              Open Safety Comparison Tool
            </Link>
          </div>
        </div>

        {/* Bottom Row: Recent Journeys */}
        <div className="bg-white rounded-3xl p-6 shadow-card border border-purple-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-brand-pink" />
              <h2 className="text-base font-extrabold text-brand-purple">Recent Journeys</h2>
            </div>
            <Link to="/route-finder" className="text-xs font-bold text-brand-purple hover:underline">
              Plan New Journey
            </Link>
          </div>

          {loadingData ? (
            <p className="text-sm text-slate-400">Loading recent journeys...</p>
          ) : journeys.length === 0 ? (
            <p className="text-sm text-slate-500">
              No saved journeys yet. Search for a route in Smart Route Finder and select an option to save it
              here.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-purple-100 text-xs uppercase text-slate-500">
                    <th className="py-2.5 pr-4">Start</th>
                    <th className="py-2.5 pr-4">Destination</th>
                    <th className="py-2.5 pr-4">Selected Route</th>
                    <th className="py-2.5 pr-4">Distance</th>
                    <th className="py-2.5 pr-4">Est. Time</th>
                    <th className="py-2.5">Saved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50">
                  {journeys.slice(0, 5).map((j) => (
                    <tr key={j.journey_id} className="hover:bg-brand-lavender/60">
                      <td className="py-3 pr-4 font-medium text-brand-charcoal">{j.start_location}</td>
                      <td className="py-3 pr-4 font-medium text-brand-purple">{j.destination}</td>
                      <td className="py-3 pr-4">{j.selected_route}</td>
                      <td className="py-3 pr-4">{j.distance} km</td>
                      <td className="py-3 pr-4">{j.estimated_time} min</td>
                      <td className="py-3 text-xs text-slate-500">
                        {new Date(j.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
