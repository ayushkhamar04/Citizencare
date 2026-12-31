import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/miscServices';
import {
  Landmark,
  Search,
  Building2,
  Info,
  BookOpen,
  PlusCircle,
  Lightbulb,
  Bell,
  LogOut,
  LogIn,
  User,
  Menu,
  X,
  ChevronDown,
  Briefcase,
  PhoneCall,
  Home,
  HelpCircle,
} from 'lucide-react';

const navItemClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
    isActive
      ? 'bg-teal-600 text-white shadow-sm'
      : 'text-slate-100 hover:bg-white/10 hover:text-white'
  }`;

const mobileLinkClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-teal-600 text-white font-semibold'
      : 'text-slate-100 hover:bg-white/10'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [hotlineOpen, setHotlineOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (!user) {
      setUnread(0);
      return;
    }
    notificationService
      .list({ unreadOnly: 'true' })
      .then((res) => setUnread(res.unreadCount || 0))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const roleHome = {
    citizen: '/citizen',
    officer: '/officer',
    admin: '/admin',
  };

  const closeMobile = () => setMobileOpen(false);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    closeMobile();
    navigate('/');
  };

  return (
    <>
      <header className="w-full bg-white">
        {/* TIER 1: Deep Navy Utility Strip */}
        <div className="bg-navy-950 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] sm:px-6">
            <div className="flex items-center gap-3 divide-x divide-white/20 leading-tight">
              <span className="font-semibold tracking-wide text-white">CivicFix Portal</span>
              <span className="hidden pl-3 text-slate-300 sm:inline">
                Municipal Services &amp; Public Grievances
              </span>
            </div>

            <div className="hidden items-center gap-4 text-[11px] font-medium text-slate-300 sm:flex">
              <Link to="/" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                <Home className="h-3 w-3" /> Home
              </Link>
              <button
                type="button"
                onClick={() => setHotlineOpen(true)}
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                <PhoneCall className="h-3 w-3" /> Contact Us
              </button>
              <Link to="/about" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                <Info className="h-3 w-3" /> About Us
              </Link>
              <a href="/#faqs" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                <HelpCircle className="h-3 w-3" /> FAQs / Help
              </a>
              <Link to="/dashboard" className="inline-flex items-center gap-1 hover:text-white transition-colors">
                <Building2 className="h-3 w-3" /> Public Board
              </Link>
            </div>
          </div>
        </div>

        {/* TIER 2: Crisp White Official Masthead */}
        <div className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <Link to="/" className="flex items-center gap-3 min-w-0" onClick={closeMobile}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy-900 text-white shadow-sm ring-2 ring-teal-500/25">
                <Landmark className="h-5 w-5" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] font-medium text-slate-500 truncate">
                  Municipal Infrastructure Services
                </p>
                <p className="font-display text-xs font-extrabold uppercase tracking-wide text-navy-900 sm:text-sm">
                  Department of Civic Repairs &amp; Public Grievances
                </p>
              </div>
            </Link>

            <div className="hidden text-right md:block shrink-0">
              <Link
                to="/"
                className="inline-block rounded-md bg-navy-900 px-3.5 py-1 font-display text-base font-extrabold tracking-widest text-white shadow-sm"
              >
                CIVIC<span className="text-teal-400">FIX</span>
              </Link>
              <p className="mt-1 text-[11px] font-medium text-slate-600">
                Centralized Civic Issue Redress And Monitoring System
              </p>
            </div>
          </div>
        </div>

        {/* TIER 3: Navy Blue Sticky Navigation Bar */}
        <nav className="sticky top-0 z-40 border-b border-navy-950 bg-navy-900 shadow-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
            <div className="hidden items-center gap-1 lg:flex">
              <NavLink to="/dashboard" className={navItemClass}>
                <Search className="h-3.5 w-3.5" />
                <span>View Status</span>
              </NavLink>
              <NavLink to="/about" className={navItemClass}>
                <Building2 className="h-3.5 w-3.5" />
                <span>About</span>
              </NavLink>
              <NavLink to="/blog" className={navItemClass}>
                <BookOpen className="h-3.5 w-3.5" />
                <span>Blog</span>
              </NavLink>
              {user && (
                <NavLink to={roleHome[user.role]} className={navItemClass}>
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>Workspace</span>
                </NavLink>
              )}
              {user?.role === 'citizen' && (
                <NavLink to="/citizen/new" className={navItemClass}>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Report Issue</span>
                </NavLink>
              )}
              {user && (
                <NavLink to="/suggestions" className={navItemClass}>
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>Suggestions</span>
                </NavLink>
              )}
              <button
                type="button"
                onClick={() => setHotlineOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Helpline</span>
              </button>
            </div>

            <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-100 lg:hidden">
              Navigation
            </span>

            <div className="flex items-center gap-2 shrink-0">
              {user ? (
                <>
                  <Link
                    to="/notifications"
                    className="relative inline-flex items-center justify-center rounded-md border border-white/15 bg-navy-800 p-2 text-slate-100 hover:bg-navy-700 hover:text-white transition-colors"
                    aria-label="Notifications"
                  >
                    <Bell className="h-4 w-4" />
                    {unread > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-teal-500 px-1 text-[10px] font-bold text-white shadow-sm">
                        {unread > 9 ? '9+' : unread}
                      </span>
                    )}
                  </Link>

                  <div className="relative hidden sm:block" ref={profileMenuRef}>
                    <button
                      type="button"
                      onClick={() => setProfileOpen((prev) => !prev)}
                      className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-navy-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-700 transition-colors"
                    >
                      <User className="h-3.5 w-3.5 text-teal-300" />
                      <span className="max-w-[110px] truncate">{user.name?.split(' ')[0]}</span>
                      <span className="rounded bg-teal-500/20 border border-teal-400/30 px-1.5 py-0.5 text-[10px] uppercase text-teal-200">
                        {user.role}
                      </span>
                      <ChevronDown className={`h-3.5 w-3.5 text-slate-300 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {profileOpen && (
                      <div className="absolute right-0 mt-2 w-60 rounded-lg border border-slate-200 bg-white p-2 shadow-xl animate-slide-up z-50">
                        <div className="border-b border-slate-100 px-3 py-2 mb-1">
                          <p className="text-sm font-bold text-navy-900 truncate">{user.name}</p>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>

                        <Link
                          to="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-navy-50 hover:text-navy-900"
                        >
                          <User className="h-4 w-4 text-navy-600" /> Account Profile
                        </Link>

                        <Link
                          to={roleHome[user.role]}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-navy-50 hover:text-navy-900"
                        >
                          <Briefcase className="h-4 w-4 text-navy-600" /> Workspace
                        </Link>

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                        >
                          <LogOut className="h-4 w-4 text-red-600" /> Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="hidden items-center gap-2 sm:flex">
                  <Link
                    to="/register"
                    className="rounded-md border border-white/25 bg-transparent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
                  >
                    Register
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 rounded-md bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-teal-500 transition-colors"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Sign In</span>
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                className="rounded-md border border-white/20 bg-navy-800 p-1.5 text-white hover:bg-navy-700 lg:hidden"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="border-t border-white/10 bg-navy-900 px-4 pb-4 pt-2 lg:hidden animate-slide-up space-y-1">
              <NavLink to="/" end className={mobileLinkClass} onClick={closeMobile}>
                <Home className="h-4 w-4" /> Home
              </NavLink>
              <NavLink to="/dashboard" className={mobileLinkClass} onClick={closeMobile}>
                <Search className="h-4 w-4" /> View Status / Public Board
              </NavLink>
              <NavLink to="/about" className={mobileLinkClass} onClick={closeMobile}>
                <Building2 className="h-4 w-4" /> About
              </NavLink>
              <NavLink to="/blog" className={mobileLinkClass} onClick={closeMobile}>
                <BookOpen className="h-4 w-4" /> Blog
              </NavLink>
              {user && (
                <NavLink to={roleHome[user.role]} className={mobileLinkClass} onClick={closeMobile}>
                  <Briefcase className="h-4 w-4" /> Workspace ({user.role})
                </NavLink>
              )}
              {user?.role === 'citizen' && (
                <NavLink to="/citizen/new" className={mobileLinkClass} onClick={closeMobile}>
                  <PlusCircle className="h-4 w-4" /> Report Issue
                </NavLink>
              )}
              {user && (
                <NavLink to="/suggestions" className={mobileLinkClass} onClick={closeMobile}>
                  <Lightbulb className="h-4 w-4" /> Suggestions
                </NavLink>
              )}
              <button
                type="button"
                onClick={() => {
                  closeMobile();
                  setHotlineOpen(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-medium text-slate-100 hover:bg-white/10"
              >
                <PhoneCall className="h-4 w-4" /> Helpline
              </button>

              <div className="border-t border-white/10 pt-2 mt-2">
                {user ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={closeMobile}
                      className="flex items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-medium text-slate-100 hover:bg-white/10"
                    >
                      <User className="h-4 w-4" /> Profile ({user.name?.split(' ')[0]})
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-semibold text-red-200 hover:bg-white/10"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link to="/login" onClick={closeMobile} className="btn-primary py-2 text-xs">
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={closeMobile}
                      className="inline-flex items-center justify-center rounded-lg border border-white/25 py-2 text-xs font-semibold text-white hover:bg-white/10"
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Emergency Helpline Modal */}
      {hotlineOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-sm p-4"
          onClick={() => setHotlineOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-navy-900 px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4 text-teal-400" />
                <h3 className="font-display text-sm font-bold uppercase tracking-wide text-white">
                  Emergency Dispatch Helplines
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHotlineOpen(false)}
                className="rounded p-1 text-slate-300 hover:bg-navy-800 hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-2.5 text-sm">
              {[
                { label: 'Police Emergency', number: '100 / 112' },
                { label: 'Fire & Hazard Control', number: '101' },
                { label: 'Water Supply Control Room', number: '1800-CIVIC-WATER' },
                { label: 'Electrical Hazard Line', number: '1800-POWER-HELP' },
              ].map((line) => (
                <div
                  key={line.label}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <span className="font-medium text-slate-700">{line.label}</span>
                  <span className="font-mono font-bold text-sm text-navy-900">{line.number}</span>
                </div>
              ))}

              <button type="button" onClick={() => setHotlineOpen(false)} className="btn-primary mt-3 w-full">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
