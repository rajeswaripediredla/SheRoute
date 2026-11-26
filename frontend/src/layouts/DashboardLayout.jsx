import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  Scale,
  AlertOctagon,
  Users,
  Radio,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import SheRouteLogo from '../assets/SheRouteLogo';
import { useAuth } from '../services/authContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/route-finder', label: 'Smart Route Finder', icon: Map },
  { to: '/safety-comparison', label: 'Safety Comparison', icon: Scale },
  { to: '/emergency-sos', label: 'Emergency SOS', icon: AlertOctagon },
  { to: '/trusted-contacts', label: 'Trusted Contacts', icon: Users },
  { to: '/live-location', label: 'Live Location Sharing', icon: Radio },
];

export default function DashboardLayout({ title, subtitle, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition ${
      isActive
        ? 'bg-brand-purple text-white shadow-soft'
        : 'text-slate-600 hover:bg-brand-purple-light hover:text-brand-purple'
    }`;

  return (
    <div className="min-h-screen bg-brand-lavender flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col bg-white border-r border-purple-100 px-4 py-6 justify-between sticky top-0 h-screen">
        <div className="space-y-8">
          <Link to="/" className="px-2 block">
            <SheRouteLogo size="md" showTagline />
          </Link>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} className={navLinkClass}>
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-4 border-t border-purple-100">
          <Link
            to="/emergency-sos"
            className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-brand-pink text-white font-bold text-sm shadow-md hover:bg-brand-pink-dark transition"
          >
            <AlertOctagon className="h-4 w-4" />
            Quick Emergency SOS
          </Link>

          <div className="p-3 rounded-2xl bg-brand-lavender flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-brand-purple truncate">{user?.full_name}</p>
              <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="p-2 rounded-xl text-slate-500 hover:text-brand-pink hover:bg-white transition"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-brand-charcoal/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-white h-full px-4 py-6 flex flex-col justify-between shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between px-1">
                <SheRouteLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={navLinkClass}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-purple-200 text-brand-purple font-semibold text-sm"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/85 backdrop-blur-md border-b border-purple-100 px-4 sm:px-8 py-4 sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-brand-purple hover:bg-brand-purple-light"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold text-brand-purple truncate">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-slate-500 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/emergency-sos"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-pink text-white text-xs sm:text-sm font-bold shadow-sm hover:bg-brand-pink-dark transition"
            >
              <AlertOctagon className="h-4 w-4" />
              SOS
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-purple-200 text-brand-purple text-xs font-semibold hover:bg-brand-purple-light transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
