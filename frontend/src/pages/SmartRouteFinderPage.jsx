import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LocateFixed,
  Navigation,
  Lightbulb,
  AlertTriangle,
  Shield,
  ShieldCheck,
  Zap,
  Building2,
  CheckCircle2,
  Scale,
  Clock,
  Route,
  MessageSquarePlus,
  Star,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LeafletMapView from '../components/LeafletMapView';
import RouteFeedbackModal from '../components/RouteFeedbackModal';
import { useGeolocation } from '../hooks/useGeolocation';
import api from '../services/api';

const QUICK_PRESETS = [
  { start: 'Central Station', dest: 'University Campus' },
  { start: 'City Library', dest: 'General Hospital' },
  { start: 'Market Square', dest: 'Tech Park' },
];

export default function SmartRouteFinderPage() {
  const routerLocation = useLocation();
  const navigate = useNavigate();
  const { location: gpsLocation, loading: geoLoading, error: geoError, requestCurrentLocation } =
    useGeolocation();

  const [startLocation, setStartLocation] = useState('Central Station');
  const [destination, setDestination] = useState(routerLocation.state?.presetDestination || 'University Campus');
  const [startCoords, setStartCoords] = useState(routerLocation.state?.presetStartCoords || null);
  const [routePreference, setRoutePreference] = useState(routerLocation.state?.presetPreference || 'safety');

  const [routes, setRoutes] = useState([]);
  const [queryMeta, setQueryMeta] = useState(null);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [disclaimer, setDisclaimer] = useState('');
  const [searching, setSearching] = useState(false);
  const [savingSelection, setSavingSelection] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [feedbackRoute, setFeedbackRoute] = useState(null);

  const runSearch = async (overrideStart, overrideDest, overrideCoords, overridePreference) => {
    const startVal = (overrideStart ?? startLocation).trim();
    const destVal = (overrideDest ?? destination).trim();
    const prefVal = overridePreference ?? routePreference;
    if (!startVal || !destVal) {
      setError('Please enter both a starting location and a destination.');
      return;
    }

    setError('');
    setStatusMessage('');
    setSearching(true);
    try {
      const res = await api.post('/routes/search', {
        start_location: startVal,
        destination: destVal,
        start_coords: overrideCoords ?? startCoords,
        route_preference: prefVal,
      });
      const fetchedRoutes = res.data.routes || [];
      setRoutes(fetchedRoutes);
      setQueryMeta(res.data.query || null);
      setDisclaimer(res.data.disclaimer || '');
      if (fetchedRoutes.length > 0) {
        const preferred = fetchedRoutes.find((r) => r.is_preferred_match) || fetchedRoutes[0];
        setSelectedRouteId(preferred.route_id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    runSearch(
      startLocation,
      routerLocation.state?.presetDestination || destination,
      routerLocation.state?.presetStartCoords || null,
      routerLocation.state?.presetPreference || routePreference
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePreferenceChange = (nextPreference) => {
    setRoutePreference(nextPreference);
    if (routes.length > 0) {
      const sorted = [...routes].sort((a, b) =>
        nextPreference === 'fastest'
          ? a.estimated_time_min - b.estimated_time_min || b.indicative_safety_score - a.indicative_safety_score
          : b.indicative_safety_score - a.indicative_safety_score || a.estimated_time_min - b.estimated_time_min
      );
      const updated = sorted.map((r, idx) => ({
        ...r,
        is_preferred_match: idx === 0,
      }));
      setRoutes(updated);
      setSelectedRouteId(updated[0].route_id);
    }
  };

  const handleUseCurrentLocation = async () => {
    setError('');
    try {
      const coords = await requestCurrentLocation();
      setStartCoords(coords);
      setStartLocation(`Current GPS (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelectAndSaveJourney = async (route) => {
    setSelectedRouteId(route.route_id);
    setSavingSelection(true);
    setError('');
    setStatusMessage('');
    try {
      await api.post('/routes/select', {
        start_location: queryMeta?.start_location || startLocation,
        destination: queryMeta?.destination || destination,
        distance: route.distance_km,
        estimated_time: route.estimated_time_min,
        selected_route: route.route_name,
      });
      setStatusMessage(`Saved "${route.route_name}" to your journey history.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingSelection(false);
    }
  };

  const selectedRoute = routes.find((r) => r.route_id === selectedRouteId) || routes[0] || null;

  return (
    <DashboardLayout
      title="Smart Route Finder"
      subtitle="Compare available route alternatives with safety indicators on an interactive map"
    >
      <div className="space-y-6">
        {/* Search Form */}
        <div className="bg-white rounded-3xl p-6 shadow-card border border-purple-100 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch();
            }}
            className="grid md:grid-cols-12 gap-4 items-end"
          >
            <div className="md:col-span-5">
              <label className="block text-xs font-bold text-brand-purple uppercase tracking-wide mb-1.5">
                Starting Location
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={startLocation}
                  onChange={(e) => {
                    setStartLocation(e.target.value);
                    setStartCoords(null);
                  }}
                  placeholder="Enter starting point"
                  className="w-full px-4 py-2.5 rounded-xl border border-purple-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink/40 focus:border-brand-purple"
                />
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={geoLoading}
                  title="Use current browser location"
                  className="px-3.5 py-2.5 rounded-xl bg-brand-purple-light text-brand-purple text-xs font-bold hover:bg-purple-100 transition shrink-0 inline-flex items-center gap-1.5"
                >
                  <LocateFixed className="h-4 w-4 text-brand-pink" />
                  {geoLoading ? 'GPS...' : 'Use GPS'}
                </button>
              </div>
            </div>

            <div className="md:col-span-5">
              <label className="block text-xs font-bold text-brand-purple uppercase tracking-wide mb-1.5">
                Destination
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Enter destination"
                className="w-full px-4 py-2.5 rounded-xl border border-purple-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink/40 focus:border-brand-purple"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={searching}
                className="w-full py-2.5 px-4 rounded-xl bg-brand-purple text-white text-sm font-bold hover:bg-brand-purple-dark transition shadow-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Navigation className="h-4 w-4" />
                {searching ? 'Finding...' : 'Search'}
              </button>
            </div>
          </form>

          <div className="rounded-2xl bg-brand-lavender p-3.5 border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-brand-purple">
                Do you want a Safety Route or Fastest Route?
              </p>
              <p className="text-[11px] text-slate-500">
                Choose your priority to highlight and order route options (all alternatives remain visible).
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-white p-1 border border-purple-200 shrink-0">
              <button
                type="button"
                onClick={() => handlePreferenceChange('safety')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  routePreference === 'safety'
                    ? 'bg-brand-purple text-white shadow-sm'
                    : 'text-slate-600 hover:text-brand-purple'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Safety Route
              </button>
              <button
                type="button"
                onClick={() => handlePreferenceChange('fastest')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition ${
                  routePreference === 'fastest'
                    ? 'bg-brand-pink text-white shadow-sm'
                    : 'text-slate-600 hover:text-brand-pink'
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                Fastest Route
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Sample presets:</span>
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.start}
                  type="button"
                  onClick={() => {
                    setStartLocation(preset.start);
                    setDestination(preset.dest);
                    setStartCoords(null);
                    runSearch(preset.start, preset.dest, null);
                  }}
                  className="px-3 py-1 rounded-full bg-brand-lavender text-brand-purple font-semibold hover:bg-purple-100 transition"
                >
                  {preset.start} → {preset.dest}
                </button>
              ))}
            </div>

            {routes.length > 0 && (
              <button
                type="button"
                onClick={() => navigate('/safety-comparison', { state: { routes } })}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-pink hover:underline"
              >
                <Scale className="h-3.5 w-3.5" />
                Compare All {routes.length} Routes Side-by-Side
              </button>
            )}
          </div>

          {(error || geoError) && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-800">
              {error || geoError}
            </div>
          )}
          {statusMessage && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {statusMessage}
            </div>
          )}
        </div>

        {/* Map & Route Cards Grid */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <LeafletMapView
              routes={routes}
              selectedRouteId={selectedRouteId}
              onSelectRoute={(id) => setSelectedRouteId(id)}
              startPoint={queryMeta?.start_point}
              endPoint={queryMeta?.end_point}
              userLocation={gpsLocation}
              heightClass="h-[460px]"
            />

            {disclaimer && (
              <div className="rounded-2xl bg-white border border-purple-100 p-4 text-xs text-slate-600 flex items-start gap-2.5 shadow-sm">
                <Shield className="h-4 w-4 text-brand-purple shrink-0 mt-0.5" />
                <p>{disclaimer}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-4">
            {routes.map((route) => {
              const isSelected = selectedRoute && selectedRoute.route_id === route.route_id;
              return (
                <div
                  key={route.route_id}
                  onClick={() => setSelectedRouteId(route.route_id)}
                  className={`cursor-pointer bg-white rounded-3xl p-5 border-2 transition shadow-card ${
                    isSelected
                      ? 'border-brand-purple ring-2 ring-brand-pink/20'
                      : 'border-purple-100 hover:border-purple-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-3.5 w-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: route.color }}
                      />
                      <div>
                        <h3 className="text-base font-extrabold text-brand-purple">{route.route_name}</h3>
                        <p className="text-[11px] text-slate-500">
                          {route.geometry_source} • {route.safety_data_source}
                        </p>
                      </div>
                    </div>

                    <span className="px-3 py-1 rounded-full bg-brand-purple-light text-brand-purple text-xs font-extrabold shrink-0">
                      Score: {route.indicative_safety_score}/100
                    </span>
                  </div>

                  {(route.is_preferred_match || route.badges?.length > 0) && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {route.is_preferred_match && (
                        <span className="px-2.5 py-0.5 rounded-full bg-brand-purple text-white text-[11px] font-bold">
                          {routePreference === 'fastest'
                            ? 'Matched: Fastest Route'
                            : 'Matched: Safety Route'}
                        </span>
                      )}
                      {route.badges?.map((badge) => (
                        <span
                          key={badge}
                          className="px-2.5 py-0.5 rounded-full bg-brand-pink-light text-brand-pink text-[11px] font-bold"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5 mt-4 text-xs">
                    <div className="rounded-xl bg-brand-lavender p-2.5 flex items-center gap-2">
                      <Route className="h-4 w-4 text-brand-purple" />
                      <div>
                        <p className="text-slate-500">Distance</p>
                        <p className="font-bold text-brand-charcoal">{route.distance_km} km</p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-brand-lavender p-2.5 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-brand-pink" />
                      <div>
                        <p className="text-slate-500">Est. Time</p>
                        <p className="font-bold text-brand-charcoal">{route.estimated_time_min} min</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <p className="flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>
                        <strong>Lighting:</strong> {route.lighting_information}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-brand-pink shrink-0 mt-0.5" />
                      <span>
                        <strong>Concerns:</strong> {route.concern_summary}
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <Building2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Nearby Facilities:</strong> {route.nearby_police_stations} police •{' '}
                        {route.nearby_hospitals} hospitals • {route.public_facilities} public places
                      </span>
                    </p>
                  </div>

                  <div className="mt-3 rounded-2xl bg-brand-lavender p-3 text-xs space-y-1 border border-purple-100">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand-purple flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-amber-500 fill-current" />
                        Traveler Feedback ({route.community_feedback?.report_count || 0})
                      </span>
                      {route.community_feedback?.avg_rating ? (
                        <span className="font-extrabold text-brand-pink">
                          {route.community_feedback.avg_rating}/5 Avg
                        </span>
                      ) : (
                        <span className="text-slate-400">No reports yet</span>
                      )}
                    </div>
                    {route.community_feedback?.report_count > 0 && (
                      <>
                        <p className="text-slate-600">
                          Broken streetlight reports: <strong>{route.community_feedback.broken_streetlight_reports}</strong> •
                          Problem reports: <strong>{route.community_feedback.problem_reports}</strong>
                        </p>
                        {route.community_feedback.recent_reports?.[0] && (
                          <p className="text-slate-600 italic">
                            &ldquo;{route.community_feedback.recent_reports[0].experience_summary}&rdquo;
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-purple-50 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectAndSaveJourney(route);
                      }}
                      disabled={savingSelection}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-brand-purple text-white text-xs font-bold hover:bg-brand-purple-dark transition"
                    >
                      {savingSelection && isSelected ? 'Saving...' : 'Choose & Save'}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFeedbackRoute(route);
                      }}
                      className="px-3 py-2.5 rounded-xl bg-brand-pink-light text-brand-pink text-xs font-bold hover:bg-pink-100 transition inline-flex items-center gap-1"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      Feedback
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('/safety-comparison', { state: { routes } });
                      }}
                      className="px-3 py-2.5 rounded-xl border border-purple-200 text-brand-purple text-xs font-bold hover:bg-brand-purple-light transition"
                    >
                      Compare
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <RouteFeedbackModal
        isOpen={Boolean(feedbackRoute)}
        route={feedbackRoute}
        onClose={() => setFeedbackRoute(null)}
        onSubmitted={(data) => {
          setStatusMessage(data.message || 'Route feedback saved.');
          runSearch();
        }}
      />
    </DashboardLayout>
  );
}
