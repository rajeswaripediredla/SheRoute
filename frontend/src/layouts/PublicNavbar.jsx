import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import SheRouteLogo from '../assets/SheRouteLogo';
import { useAuth } from '../services/authContext';

export default function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const isHome = location.pathname === '/';

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-purple-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="focus:outline-none">
          <SheRouteLogo size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-brand-charcoal">
          <Link to="/" className="hover:text-brand-purple transition">
            Home
          </Link>
          <a href={isHome ? '#about' : '/#about'} className="hover:text-brand-purple transition">
            About
          </a>
          <a href={isHome ? '#features' : '/#features'} className="hover:text-brand-purple transition">
            Features
          </a>
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-xl bg-brand-purple text-white font-semibold hover:bg-brand-purple-dark transition shadow-sm"
            >
              Go to Dashboard
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-brand-purple font-semibold hover:bg-brand-purple-light transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-brand-pink text-white font-semibold hover:bg-brand-pink-dark transition shadow-sm"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl text-brand-purple hover:bg-brand-purple-light"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-purple-100 px-4 py-4 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-brand-charcoal"
          >
            Home
          </Link>
          <a
            href={isHome ? '#about' : '/#about'}
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-brand-charcoal"
          >
            About
          </a>
          <a
            href={isHome ? '#features' : '/#features'}
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-brand-charcoal"
          >
            Features
          </a>
          <div className="pt-2 flex flex-col gap-2">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-brand-purple text-white font-semibold text-sm"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-brand-purple text-brand-purple font-semibold text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-brand-pink text-white font-semibold text-sm"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
