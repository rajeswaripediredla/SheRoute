import { AlertTriangle, X } from 'lucide-react';

export default function SosConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  loading,
  location,
  contactsCount,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-pink-100 animate-fadeIn">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-brand-pink-light text-brand-pink flex items-center justify-center shrink-0">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-brand-purple">Confirm Emergency SOS</h3>
              <p className="text-xs text-slate-500">Demonstration alert preparation</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close confirmation dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm text-slate-600">
          <p>
            This will prepare an emergency alert message for{' '}
            <span className="font-semibold text-brand-purple">
              {contactsCount > 0 ? `${contactsCount} saved trusted contact(s)` : 'sample demonstration contacts'}
            </span>
            .
          </p>
          <div className="rounded-xl bg-brand-lavender p-3 text-xs space-y-1 border border-purple-100">
            <p className="font-semibold text-brand-purple">Location Included:</p>
            <p className="text-slate-600">
              {location
                ? `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`
                : 'Location permission not granted (alert draft will note unavailable coordinates).'}
            </p>
          </div>
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
            Note: In this initial release, SOS logs a simulated alert in MySQL and prepares a shareable alert
            draft. No real SMS or automated emergency call is sent externally.
          </p>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand-pink hover:bg-brand-pink-dark shadow-md transition disabled:opacity-60"
          >
            {loading ? 'Preparing SOS...' : 'Confirm & Prepare SOS'}
          </button>
        </div>
      </div>
    </div>
  );
}
