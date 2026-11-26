import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  CheckCircle2,
  Lightbulb,
  Building2,
  Clock,
  Route,
  Info,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';

function ScoreBar({ label, value, barColor = 'bg-brand-purple' }) {
  const safeVal = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-slate-600 font-medium">{label}</span>
        <span className="font-bold text-brand-purple">{safeVal}/100</span>
      </div>
      <div className="h-2 rounded-full bg-purple-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${safeVal}%` }}
        />
      </div>
    </div>
  );
}

export default function SafetyComparisonPage() {
  const routerLocation = useLocation();
  const navigate = useNavigate();

  const [routes, setRoutes] = useState([]);
  const [methodology, setMethodology] = useState(null);
  const [summary, setSummary] = useState(null);
  const [chosenRoute, setChosenRoute] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadComparison() {
      setLoading(true);
      try {
        const passedRoutes = routerLocation.state?.routes || null;
        const res = await api.post('/routes/compare', { routes: passedRoutes });
        if (!active) return;
        setRoutes(res.data.routes || []);
        setMethodology(res.data.scoring_methodology || null);
        setSummary(res.data.summary || null);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadComparison();
    return () => {
      active = false;
    };
  }, [routerLocation.state]);

  const handleSelectChoice = async (route) => {
    setChosenRoute(route.route_id);
    try {
      await api.post('/routes/select', {
        start_location: 'Safety Comparison Selection',
        destination: route.route_name,
        distance: route.distance_km,
        estimated_time: route.estimated_time_min,
        selected_route: route.route_name,
      });
    } catch {
      // Selection UI state still updates cleanly
    }
  };

  return (
    <DashboardLayout
      title="Safety Comparison"
      subtitle="Transparent multi-indicator comparison to support your personal route decision"
    >
      <div className="space-y-6">
        {/* Important Safety Disclaimer Banner */}
        <div className="rounded-3xl bg-white border border-pink-200 p-5 shadow-card flex items-start gap-3.5">
          <div className="h-10 w-10 rounded-2xl bg-brand-pink-light text-brand-pink flex items-center justify-center shrink-0">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="text-xs sm:text-sm text-slate-700 space-y-1">
            <p className="font-extrabold text-brand-purple">
              Important Safety & Data Transparency Notice
            </p>
            <p>
              Safety indicators can support informed choices, but{' '}
              <strong>they cannot guarantee a completely safe route</strong>. Values marked as{' '}
              <em>Sample Demonstration Data</em> represent illustrative profiles from MySQL—never real-world
              incident guarantees.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-3xl p-10 text-center text-sm text-slate-500 shadow-card">
            Loading safety comparison indicators...
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            {summary && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-card">
                  <p className="text-xs font-bold uppercase text-slate-400">Highest Indicator Context</p>
                  <p className="text-base font-extrabold text-brand-purple mt-1">
                    {summary.highest_indicator_route}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Based on weighted lighting, facilities, and lower concern count
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-card">
                  <p className="text-xs font-bold uppercase text-slate-400">Shortest Travel Time</p>
                  <p className="text-base font-extrabold text-brand-pink mt-1">{summary.fastest_route}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Compare travel speed against street lighting & facility coverage
                  </p>
                </div>

                <div className="bg-brand-purple text-white rounded-3xl p-5 shadow-soft sm:col-span-2 lg:col-span-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase text-purple-200 flex items-center gap-1.5">
                      <Info className="h-3.5 w-3.5" />
                      Scoring Formula
                    </p>
                    <p className="text-xs text-purple-50 mt-2 leading-relaxed">{methodology?.formula}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/route-finder')}
                    className="mt-3 text-left text-xs font-bold text-pink-200 hover:text-white underline"
                  >
                    Search custom start & destination →
                  </button>
                </div>
              </div>
            )}

            {/* Comparison Cards with Progress Bars */}
            <div className="grid md:grid-cols-3 gap-6">
              {routes.map((route) => {
                const isChosen = chosenRoute === route.route_id;
                const badgeTone =
                  route.indicative_safety_score >= 78
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : route.indicative_safety_score >= 60
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200';

                return (
                  <div
                    key={route.route_id}
                    className={`bg-white rounded-3xl p-6 shadow-card border-2 flex flex-col justify-between ${
                      isChosen ? 'border-brand-pink' : 'border-purple-100'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-brand-lavender text-brand-purple text-[10px] font-bold uppercase">
                            {route.safety_data_source}
                          </span>
                          <h3 className="text-lg font-extrabold text-brand-purple mt-2">
                            {route.route_name}
                          </h3>
                        </div>
                        <div className={`px-3 py-1.5 rounded-2xl border text-center shrink-0 ${badgeTone}`}>
                          <p className="text-[10px] font-bold uppercase">Indicative</p>
                          <p className="text-base font-extrabold">{route.indicative_safety_score}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Route className="h-3.5 w-3.5 text-brand-purple" /> {route.distance_km} km
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Clock className="h-3.5 w-3.5 text-brand-pink" /> {route.estimated_time_min} min
                        </span>
                      </div>

                      {route.score_breakdown && (
                        <div className="space-y-3 pt-2 border-t border-purple-50">
                          <ScoreBar
                            label="Street Lighting (35%)"
                            value={route.score_breakdown.lighting_weight_35}
                            barColor="bg-brand-purple"
                          />
                          <ScoreBar
                            label="Fewer Reported Concerns (25%)"
                            value={route.score_breakdown.concerns_weight_25}
                            barColor="bg-brand-pink"
                          />
                          <ScoreBar
                            label="Police & Hospitals (25%)"
                            value={route.score_breakdown.emergency_access_weight_25}
                            barColor="bg-teal-600"
                          />
                          <ScoreBar
                            label="Public Facilities (15%)"
                            value={route.score_breakdown.public_places_weight_15}
                            barColor="bg-indigo-500"
                          />
                        </div>
                      )}

                      <div className="rounded-2xl bg-brand-lavender p-3 text-xs text-slate-600 space-y-1">
                        <p className="flex items-center gap-1.5">
                          <Lightbulb className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                          {route.lighting_information}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                          {route.nearby_police_stations} police • {route.nearby_hospitals} hospitals •{' '}
                          {route.public_facilities} public places
                        </p>
                        <p className="pt-1 border-t border-purple-100 text-brand-purple font-semibold">
                          Traveler Feedback:{' '}
                          {route.community_feedback?.report_count > 0
                            ? `${route.community_feedback.avg_rating}/5 (${route.community_feedback.report_count} reports, ${route.community_feedback.broken_streetlight_reports} broken light, ${route.community_feedback.problem_reports} problem)`
                            : 'No traveler reports submitted yet'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectChoice(route)}
                      className={`mt-5 w-full py-3 rounded-2xl text-xs font-extrabold transition flex items-center justify-center gap-2 ${
                        isChosen
                          ? 'bg-emerald-600 text-white'
                          : 'bg-brand-purple text-white hover:bg-brand-purple-dark'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {isChosen ? 'Selected Route Saved' : 'Select This Route'}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Detailed 7-Indicator Comparison Table */}
            <div className="bg-white rounded-3xl p-6 shadow-card border border-purple-100">
              <h3 className="text-base font-extrabold text-brand-purple mb-4">
                Detailed 7-Indicator Route Comparison Table
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-purple-100 text-xs uppercase text-slate-500">
                      <th className="py-3 pr-4">Indicator</th>
                      {routes.map((r) => (
                        <th key={r.route_id} className="py-3 px-3 text-brand-purple font-extrabold">
                          {r.route_name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-50">
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-brand-purple">1. Street Lighting</td>
                      {routes.map((r) => (
                        <td key={r.route_id} className="py-3 px-3">
                          {r.lighting_score}/100 ({r.lighting_information})
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-brand-purple">2. Reported Concerns</td>
                      {routes.map((r) => (
                        <td key={r.route_id} className="py-3 px-3">
                          {r.reported_concerns} ({r.concern_summary})
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-brand-purple">3. Nearby Police Stations</td>
                      {routes.map((r) => (
                        <td key={r.route_id} className="py-3 px-3 font-semibold">
                          {r.nearby_police_stations}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-brand-purple">4. Hospitals</td>
                      {routes.map((r) => (
                        <td key={r.route_id} className="py-3 px-3 font-semibold">
                          {r.nearby_hospitals}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-brand-purple">5. Public Places</td>
                      {routes.map((r) => (
                        <td key={r.route_id} className="py-3 px-3 font-semibold">
                          {r.public_facilities}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-brand-purple">6. Estimated Travel Time</td>
                      {routes.map((r) => (
                        <td key={r.route_id} className="py-3 px-3">
                          {r.estimated_time_min} min
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-brand-purple">7. Distance</td>
                      {routes.map((r) => (
                        <td key={r.route_id} className="py-3 px-3">
                          {r.distance_km} km
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-brand-purple">
                        8. Community Feedback &amp; Broken Lights
                      </td>
                      {routes.map((r) => (
                        <td key={r.route_id} className="py-3 px-3">
                          {r.community_feedback?.report_count > 0 ? (
                            <div className="space-y-0.5">
                              <p className="font-bold text-brand-purple">
                                {r.community_feedback.avg_rating}/5 ({r.community_feedback.report_count} reports)
                              </p>
                              <p className="text-xs text-slate-600">
                                Broken lights: {r.community_feedback.broken_streetlight_reports} • Problems:{' '}
                                {r.community_feedback.problem_reports}
                              </p>
                            </div>
                          ) : (
                            <span className="text-slate-400">No reports yet</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
