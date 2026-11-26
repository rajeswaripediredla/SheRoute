export default function SheRouteLogo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className={`${iconSize} relative flex items-center justify-center`}>
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <defs>
            <linearGradient id="sheroutePinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#54216D" />
              <stop offset="100%" stopColor="#E94B91" />
            </linearGradient>
          </defs>
          <path
            d="M32 4C18.745 4 8 14.745 8 28c0 16.5 24 32 24 32s24-15.5 24-32C56 14.745 45.255 4 32 4z"
            fill="url(#sheroutePinGrad)"
          />
          <circle cx="32" cy="27" r="14" fill="#FFFFFF" fillOpacity="0.18" />
          <path
            d="M38.2 21.8c-1.5-1.4-3.7-2.1-6.1-2.1-3.9 0-6.5 1.8-6.5 4.7 0 2.7 2.2 4 6.2 4.8 2.9.6 4.1 1.2 4.1 2.5 0 1.4-1.5 2.4-3.9 2.4-2.3 0-4.3-.8-5.9-2.2l-2 2.8c1.9 1.7 4.7 2.7 7.8 2.7 4.5 0 7.4-2.1 7.4-5.3 0-2.9-2-4.4-6.3-5.2-2.8-.6-4-1.1-4-2.2 0-1.1 1.2-1.9 3.2-1.9 1.7 0 3.3.5 4.6 1.5l1.4-2.5z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`${textSize} font-extrabold tracking-tight text-brand-purple`}>
          She<span className="text-brand-pink">Route</span>
        </span>
        {showTagline && (
          <p className="text-[11px] font-medium text-slate-500">Safety-Aware Route Finder</p>
        )}
      </div>
    </div>
  );
}
