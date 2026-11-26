import { useState } from 'react';
import { MessageSquarePlus, Star, Lightbulb, AlertTriangle, X } from 'lucide-react';
import api from '../services/api';

const QUICK_EXPERIENCE_TAGS = [
  'Well-lit & busy',
  'Felt comfortable & safe',
  'Moderate crowd',
  'Dark or isolated stretch',
];

export default function RouteFeedbackModal({ isOpen, route, onClose, onSubmitted }) {
  const [routeRating, setRouteRating] = useState(4);
  const [experienceSummary, setExperienceSummary] = useState('');
  const [brokenStreetlights, setBrokenStreetlights] = useState('none');
  const [hasRouteProblem, setHasRouteProblem] = useState(false);
  const [problemDetails, setProblemDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !route) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (experienceSummary.trim().length < 3) {
      setError('Please share how your experience was on this route.');
      return;
    }
    if (hasRouteProblem && !problemDetails.trim()) {
      setError('Please describe the problem you noticed on this route.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/feedback', {
        route_id: route.route_id,
        route_name: route.route_name,
        route_rating: routeRating,
        experience_summary: experienceSummary.trim(),
        broken_streetlights: brokenStreetlights,
        has_route_problem: hasRouteProblem,
        problem_details: hasRouteProblem ? problemDetails.trim() : '',
      });
      setExperienceSummary('');
      setBrokenStreetlights('none');
      setHasRouteProblem(false);
      setProblemDetails('');
      if (onSubmitted) onSubmitted(res.data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-purple-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-purple-100">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-brand-purple-light text-brand-purple flex items-center justify-center">
              <MessageSquarePlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-brand-purple">Share Route Feedback</h3>
              <p className="text-xs text-slate-500">{route.route_name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Question 1: How is the route? */}
          <div>
            <label className="block text-xs font-bold text-brand-purple uppercase mb-2">
              1. How is the route? (1 = Poor, 5 = Great)
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRouteRating(num)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center justify-center gap-1 transition ${
                    routeRating >= num
                      ? 'bg-brand-purple text-white border-brand-purple'
                      : 'bg-brand-lavender text-slate-500 border-purple-100'
                  }`}
                >
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Question 2: How is your experience? */}
          <div>
            <label className="block text-xs font-bold text-brand-purple uppercase mb-1.5">
              2. How was your experience?
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {QUICK_EXPERIENCE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setExperienceSummary(tag)}
                  className="px-2.5 py-1 rounded-full bg-brand-lavender text-brand-purple text-[11px] font-semibold hover:bg-purple-100"
                >
                  {tag}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              value={experienceSummary}
              onChange={(e) => setExperienceSummary(e.target.value)}
              placeholder="Describe how the route felt (crowd, lighting, visibility)..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-pink/40"
              required
            />
          </div>

          {/* Question 3: Are there any street lights broken? */}
          <div>
            <label className="block text-xs font-bold text-brand-purple uppercase mb-1.5 flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
              3. Are there any street lights broken?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'none', label: 'No, All Working' },
                { value: 'some', label: 'Yes, Some Broken' },
                { value: 'many', label: 'Yes, Many Broken' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setBrokenStreetlights(opt.value)}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-bold transition ${
                    brokenStreetlights === opt.value
                      ? 'bg-brand-pink text-white border-brand-pink'
                      : 'bg-brand-lavender text-slate-600 border-purple-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Question 4: Are there any problems in this route? */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-brand-purple uppercase flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-brand-pink" />
              4. Are there any problems in this route?
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setHasRouteProblem(false)}
                className={`flex-1 py-2 rounded-xl border text-xs font-bold transition ${
                  !hasRouteProblem
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-brand-lavender text-slate-600 border-purple-100'
                }`}
              >
                No Problems
              </button>
              <button
                type="button"
                onClick={() => setHasRouteProblem(true)}
                className={`flex-1 py-2 rounded-xl border text-xs font-bold transition ${
                  hasRouteProblem
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-brand-lavender text-slate-600 border-purple-100'
                }`}
              >
                Yes, Report Problem
              </button>
            </div>

            {hasRouteProblem && (
              <input
                type="text"
                value={problemDetails}
                onChange={(e) => setProblemDetails(e.target.value)}
                placeholder="Describe the issue (e.g., construction, isolated alley, poor visibility)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-rose-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-pink/40"
              />
            )}
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-brand-purple text-white text-xs font-bold hover:bg-brand-purple-dark transition disabled:opacity-60"
            >
              {submitting ? 'Saving Feedback...' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
