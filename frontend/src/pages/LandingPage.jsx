import { Link } from 'react-router-dom';
import {
  MapPin,
  ShieldCheck,
  AlertOctagon,
  Radio,
  ArrowRight,
  Compass,
  Building2,
  Lightbulb,
  Users,
} from 'lucide-react';
import PublicNavbar from '../layouts/PublicNavbar';
import SheRouteLogo from '../assets/SheRouteLogo';

const CORE_FEATURES = [
  {
    number: '01',
    title: 'Smart Route Finder',
    description:
      'Enter a starting point (or use your live GPS location) and destination to explore multiple route alternatives on an interactive OpenStreetMap.',
    icon: MapPin,
    accent: 'border-l-brand-purple',
  },
  {
    number: '02',
    title: 'Safety Comparison',
    description:
      'Compare route options side by side using lighting context, reported concerns, nearby police stations, hospitals, and public places.',
    icon: ShieldCheck,
    accent: 'border-l-brand-pink',
  },
  {
    number: '03',
    title: 'Emergency SOS',
    description:
      'Access a prominent confirmation-guarded SOS button that prepares an emergency alert with your location for trusted contacts.',
    icon: AlertOctagon,
    accent: 'border-l-brand-pink',
  },
  {
    number: '04',
    title: 'Live Location Sharing',
    description:
      'Opt-in to share live coordinates with selected trusted contacts during a journey and stop sharing anytime with one click.',
    icon: Radio,
    accent: 'border-l-brand-purple',
  },
];

const WORKFLOW_STEPS = [
  { step: '1. User Input', detail: 'Start + destination' },
  { step: '2. Find Routes', detail: 'Retrieve alternatives' },
  { step: '3. Gather Data', detail: 'Available safety indicators' },
  { step: '4. Compare', detail: 'Review route information' },
  { step: '5. Choose Route', detail: 'Informed user choice' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-brand-lavender flex flex-col">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-brand-lavender to-brand-pink-light/60 pt-12 pb-20 lg:pt-20 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-purple-light text-brand-purple text-xs font-bold tracking-wide uppercase">
              <Compass className="h-3.5 w-3.5 text-brand-pink" />
              A Safety-Aware Route Finder for Women
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-brand-purple leading-tight tracking-tight">
              Your Journey, <span className="text-brand-pink">Your Safety,</span> Your Choice.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Plan your journeys with confidence. Compare available routes using safety-related information
              and stay connected with your trusted contacts.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-brand-purple text-white font-bold text-sm sm:text-base shadow-soft hover:bg-brand-purple-dark transition"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-brand-purple border border-purple-200 font-bold text-sm sm:text-base hover:bg-brand-purple-light transition"
              >
                Explore Features
              </a>
            </div>

            <div className="pt-4 rounded-2xl bg-white/80 border border-purple-100 p-4 max-w-xl text-xs text-slate-600">
              <span className="font-bold text-brand-purple">Important Note:</span> Safety indicators can
              support informed travel decisions, but they cannot guarantee a completely safe route.
            </div>
          </div>

          {/* Interactive-style Map Illustration */}
          <div className="lg:col-span-6">
            <div className="relative bg-white rounded-3xl p-5 sm:p-6 shadow-soft border border-purple-100">
              <div className="flex items-center justify-between pb-4 border-b border-purple-50">
                <SheRouteLogo size="sm" />
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  Safety Context Preview
                </span>
              </div>

              {/* Stylized Vector Map Preview */}
              <div className="mt-4 relative rounded-2xl bg-gradient-to-br from-purple-50 via-slate-50 to-pink-50 h-64 overflow-hidden border border-purple-100">
                <svg viewBox="0 0 500 260" className="w-full h-full" aria-label="Route comparison illustration">
                  {/* Map grid roads */}
                  <g stroke="#E2D8EC" strokeWidth="2" fill="none">
                    <path d="M0 60 H500 M0 130 H500 M0 200 H500" />
                    <path d="M90 0 V260 M210 0 V260 M340 0 V260 M430 0 V260" />
                  </g>
                  {/* Alternative route (dashed pink) */}
                  <path
                    d="M65 205 Q 190 215, 270 140 T 430 55"
                    stroke="#E94B91"
                    strokeWidth="5"
                    strokeDasharray="8 6"
                    fill="none"
                  />
                  {/* Recommended well-lit route (solid deep purple) */}
                  <path
                    d="M65 205 Q 140 85, 275 80 T 430 55"
                    stroke="#54216D"
                    strokeWidth="7"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Start & End Pins */}
                  <circle cx="65" cy="205" r="10" fill="#54216D" stroke="#fff" strokeWidth="3" />
                  <circle cx="430" cy="55" r="10" fill="#E94B91" stroke="#fff" strokeWidth="3" />
                  {/* Public facility indicators */}
                  <circle cx="170" cy="108" r="7" fill="#0D9488" stroke="#fff" strokeWidth="2" />
                  <circle cx="305" cy="76" r="7" fill="#2563EB" stroke="#fff" strokeWidth="2" />
                </svg>

                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur rounded-xl px-3 py-2 shadow-sm border border-purple-100 text-xs">
                  <p className="font-bold text-brand-purple">Main Ave Corridor</p>
                  <p className="text-slate-500">Well-lit • 3 Police Points (Sample)</p>
                </div>

                <div className="absolute bottom-3 right-3 bg-brand-pink text-white rounded-xl px-3.5 py-2 shadow-md text-xs font-bold flex items-center gap-1.5">
                  <AlertOctagon className="h-4 w-4" />
                  SOS & Live Share Ready
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-brand-lavender">
                  <Lightbulb className="h-4 w-4 text-brand-purple mx-auto mb-1" />
                  <p className="text-xs font-bold text-brand-purple">Lighting</p>
                  <p className="text-[11px] text-slate-500">Route Context</p>
                </div>
                <div className="p-3 rounded-2xl bg-brand-lavender">
                  <Building2 className="h-4 w-4 text-brand-pink mx-auto mb-1" />
                  <p className="text-xs font-bold text-brand-purple">Facilities</p>
                  <p className="text-[11px] text-slate-500">Police & Hospitals</p>
                </div>
                <div className="p-3 rounded-2xl bg-brand-lavender">
                  <Users className="h-4 w-4 text-brand-purple mx-auto mb-1" />
                  <p className="text-xs font-bold text-brand-purple">Contacts</p>
                  <p className="text-[11px] text-slate-500">Quick SOS Draft</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About / Problem & Idea Section */}
      <section id="about" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-purple">
              Looking Beyond Just the Shortest Route
            </h2>
            <div className="h-1 w-16 bg-brand-pink rounded-full mt-3" />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-3xl p-6 sm:p-8 bg-brand-lavender border border-purple-100 border-l-4 border-l-brand-pink shadow-card">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-brand-pink">
                The Problem
              </h3>
              <p className="mt-3 text-slate-700 leading-relaxed">
                Most navigation apps focus solely on distance and travel time. Safety-related context—such
                as street lighting, reported concerns, or nearby public places—is often difficult to compare
                at a glance before starting a trip.
              </p>
            </div>

            <div className="rounded-3xl p-6 sm:p-8 bg-brand-lavender border border-purple-100 border-l-4 border-l-brand-purple shadow-card">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-brand-purple">
                Our Approach
              </h3>
              <p className="mt-3 text-slate-700 leading-relaxed">
                SheRoute brings route planning, transparent safety context, trusted contacts, opt-in live
                location sharing, and quick emergency SOS access together into one calm, simple experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section id="features" className="py-16 bg-brand-lavender">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-purple">Core Features</h2>
              <p className="text-slate-600 mt-1">Plan better, understand context, and reach help quickly.</p>
            </div>
            <Link
              to="/register"
              className="text-sm font-bold text-brand-pink hover:text-brand-pink-dark inline-flex items-center gap-1"
            >
              Create free account <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {CORE_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.number}
                  className={`bg-white rounded-3xl p-6 sm:p-7 shadow-card border border-purple-100 border-l-4 ${feat.accent} hover:-translate-y-0.5 transition`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-extrabold tracking-widest text-brand-pink uppercase">
                      {feat.number} • Feature
                    </span>
                    <div className="h-10 w-10 rounded-2xl bg-brand-purple-light text-brand-purple flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="text-lg font-extrabold text-brand-purple">{feat.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{feat.description}</p>
                </div>
              );
            })}
          </div>

          {/* Workflow Strip */}
          <div className="mt-12 bg-white rounded-3xl p-6 sm:p-8 border border-purple-100 shadow-card">
            <h3 className="text-base font-extrabold text-brand-purple mb-5 text-center">
              How SheRoute Works
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl bg-brand-lavender p-4 text-center border border-purple-100"
                >
                  <p className="text-xs font-extrabold text-brand-purple">{item.step}</p>
                  <p className="text-[11px] text-slate-500 mt-1">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-purple text-white py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-purple-100">
          <p className="font-semibold">
            SheRoute – A Safety-Aware Route Finder for Women
          </p>
          <p>
            Safety indicators support informed travel choices and do not replace personal judgment or local
            emergency services.
          </p>
        </div>
      </footer>
    </div>
  );
}
