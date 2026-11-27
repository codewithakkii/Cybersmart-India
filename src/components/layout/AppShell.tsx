import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  FileSearch,
  Flag,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Network,
  Shield,
  ShieldAlert,
  Sun,
  Terminal,
  Trophy,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { CybersmartLogo } from '../common/CybersmartLogo';

const DASHBOARD_GROUPS = [
  {
    label: 'General',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/courses', label: 'Courses', icon: BookOpen },
      { to: '/learning-paths', label: 'Learning Paths', icon: Compass },
    ],
  },
  {
    label: 'Practice Arena',
    items: [
      { to: '/labs/terminal', label: 'Linux Terminal', icon: Terminal },
      { to: '/labs/python', label: 'Python Playground', icon: Code2 },
      { to: '/labs', label: 'Practical Labs', icon: Shield },
      { to: '/ctf', label: 'CTF Arena', icon: Flag },
      { to: '/labs/soc', label: 'SOC Simulator', icon: ShieldAlert },
      { to: '/labs/networking', label: 'Networking Lab', icon: Network },
      { to: '/labs/forensics', label: 'Digital Forensics', icon: FileSearch },
    ],
  },
  {
    label: 'Assessments & Resources',
    items: [
      { to: '/quizzes', label: 'Quizzes & Exams', icon: HelpCircle },
      { to: '/interview-prep', label: 'Interview Prep', icon: BookOpen },
      { to: '/tools', label: '32 Cyber Tools', icon: Wrench },
      { to: '/resources', label: 'Resource Library', icon: BookOpen },
    ],
  },
  {
    label: 'Achievements & Account',
    items: [
      { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
      { to: '/certificates', label: 'Certificates', icon: Award },
      { to: '/profile', label: 'Profile & Settings', icon: User },
    ],
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    firebaseUser,
    me,
    theme,
    toggleTheme,
    language,
    setLanguage,
    t,
    signInWithGoogle,
    signOut,
    toasts,
    dismissToast,
    apiFetch,
    refreshMe,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const isPublicLanding = location.pathname === '/';
  const isWorkspaceRoute = !isPublicLanding && !['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname);

  const unreadCount = me?.notifications.filter((n) => !n.isRead).length || 0;
  const isStaff = me?.user.role === 'admin' || me?.user.role === 'moderator';

  const markAllRead = async () => {
    try {
      await apiFetch('/api/notifications/read', { method: 'POST', body: JSON.stringify({}) });
      await refreshMe();
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#080D15] dark:text-[#E2E8F0]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E2E8F0] dark:border-[#243244] bg-white/95 dark:bg-[#080D15]/95 backdrop-blur">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand mark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" aria-label="Cybersmart India Home">
              <CybersmartLogo />
            </Link>
          </div>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#475569] dark:text-[#94A3B8]">
            <Link to="/courses" className={`whitespace-nowrap shrink-0 hover:text-[#0F172A] dark:hover:text-white transition-colors ${location.pathname.startsWith('/courses') ? 'text-[#059669] dark:text-[#00E69C]' : ''}`}>
              {t.nav.courses}
            </Link>
            <Link to="/learning-paths" className={`whitespace-nowrap shrink-0 hover:text-[#0F172A] dark:hover:text-white transition-colors ${location.pathname.startsWith('/learning-paths') ? 'text-[#059669] dark:text-[#00E69C]' : ''}`}>
              {t.nav.paths}
            </Link>
            <Link to="/labs" className={`whitespace-nowrap shrink-0 hover:text-[#0F172A] dark:hover:text-white transition-colors ${location.pathname.startsWith('/labs') || location.pathname.startsWith('/ctf') ? 'text-[#059669] dark:text-[#00E69C]' : ''}`}>
              {t.nav.practice}
            </Link>
            <Link to="/tools" className={`whitespace-nowrap shrink-0 hover:text-[#0F172A] dark:hover:text-white transition-colors ${location.pathname.startsWith('/tools') ? 'text-[#059669] dark:text-[#00E69C]' : ''}`}>
              {t.nav.tools}
            </Link>
            <Link to="/leaderboard" className={`whitespace-nowrap shrink-0 hover:text-[#0F172A] dark:hover:text-white transition-colors ${location.pathname.startsWith('/leaderboard') ? 'text-[#059669] dark:text-[#00E69C]' : ''}`}>
              {t.nav.leaderboard}
            </Link>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            {firebaseUser ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                {t.nav.dashboard}
              </Link>
            ) : (
              <Link
                to="/dashboard"
                className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                {t.nav.startLearning}
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area (Public Full-Width or Workspace with Collapsible Sidebar) */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {isWorkspaceRoute && (
          <aside
            aria-label="Workspace sidebar"
            className={`hidden lg:flex flex-col shrink-0 border-r border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#0B1220] transition-all ${
              sidebarCollapsed ? 'w-16' : 'w-64'
            }`}
          >
            <div className="flex items-center justify-between px-3 py-3 border-b border-[#E2E8F0] dark:border-[#243244]">
              {!sidebarCollapsed && (
                <span className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8] px-1">
                  Learning Workspace
                </span>
              )}
              <button
                type="button"
                onClick={() => setSidebarCollapsed((c) => !c)}
                className="p-1.5 rounded-md text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#111C2D]"
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 px-2 space-y-5">
              {DASHBOARD_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1">
                  {!sidebarCollapsed && (
                    <div className="px-2.5 pb-1 text-[11px] font-semibold text-[#64748B]">
                      {group.label}
                    </div>
                  )}
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.to === '/labs'
                        ? location.pathname === '/labs'
                        : location.pathname === item.to || location.pathname.startsWith(item.to + '/');
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        title={sidebarCollapsed ? item.label : undefined}
                        className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#059669]/12 dark:bg-[#00E69C]/12 text-[#059669] dark:text-[#00E69C] font-semibold'
                            : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#111C2D] hover:text-[#0F172A] dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              ))}

              {isStaff && (
                <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#243244]">
                  <Link
                    to="/admin"
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-semibold ${
                      location.pathname.startsWith('/admin')
                        ? 'bg-[#0284C7]/15 text-[#0284C7] dark:text-[#38BDF8]'
                        : 'text-[#0284C7] dark:text-[#38BDF8] hover:bg-[#F1F5F9] dark:hover:bg-[#111C2D]'
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && <span>Admin Console</span>}
                  </Link>
                </div>
              )}
            </div>

            {/* Workspace Utilities: Theme, Hindi/English, Auth */}
            <div className="p-3 border-t border-[#E2E8F0] dark:border-[#243244] space-y-2">
              {!sidebarCollapsed && (
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                    className="flex-1 py-1.5 px-2 text-xs font-medium rounded-md border border-[#E2E8F0] dark:border-[#243244] hover:border-[#059669] dark:hover:border-[#00E69C] transition-colors"
                  >
                    {language === 'en' ? 'हिन्दी' : 'English'}
                  </button>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="p-1.5 rounded-md border border-[#E2E8F0] dark:border-[#243244] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
                    aria-label="Toggle color theme"
                  >
                    {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </button>
                  {firebaseUser && (
                    <button
                      type="button"
                      onClick={() => setNotifOpen((o) => !o)}
                      className="relative p-1.5 rounded-md border border-[#E2E8F0] dark:border-[#243244] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white"
                      aria-label="View notifications"
                    >
                      <Bell className="w-4 h-4" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 text-[10px] font-mono font-bold rounded-full bg-[#059669] dark:bg-[#00E69C] text-white dark:text-[#041510] flex items-center justify-center">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  )}
                </div>
              )}

              {firebaseUser ? (
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-lg border border-[#E2E8F0] dark:border-[#243244] text-[#475569] dark:text-[#94A3B8] hover:text-[#EF4444] transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {!sidebarCollapsed && <span>{t.nav.signOut}</span>}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="w-full py-2 px-3 text-xs font-semibold rounded-lg border border-[#059669] dark:border-[#00E69C] text-[#059669] dark:text-[#00E69C] hover:bg-[#059669]/10 transition-colors"
                >
                  {sidebarCollapsed ? 'In' : 'Sign In with Google'}
                </button>
              )}
            </div>
          </aside>
        )}

        <main className="flex-1 min-w-0">
          {/* Compact Workspace Sub-bar for Breadcrumb & Quick Preferences */}
          {isWorkspaceRoute && (
            <div className="border-b border-[#E2E8F0] dark:border-[#243244] bg-white/70 dark:bg-[#0F172A]/60 px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#475569] dark:text-[#94A3B8]">
                <Link to="/" className="hover:text-[#0F172A] dark:hover:text-white">Home</Link>
                {location.pathname
                  .split('/')
                  .filter(Boolean)
                  .map((seg, i, arr) => {
                    const href = '/' + arr.slice(0, i + 1).join('/');
                    return (
                      <React.Fragment key={href}>
                        <span aria-hidden="true">/</span>
                        <Link to={href} className="capitalize hover:text-[#0F172A] dark:hover:text-white">
                          {seg.replace(/-/g, ' ')}
                        </Link>
                      </React.Fragment>
                    );
                  })}
              </div>
              <div className="flex items-center gap-3">
                {me && (
                  <span className="font-mono tabular-nums text-[#059669] dark:text-[#00E69C] font-semibold">
                    {me.user.totalXp} XP · {me.rankInfo.current.name}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                  className="lg:hidden px-2 py-1 rounded border border-[#E2E8F0] dark:border-[#243244]"
                >
                  {language === 'en' ? 'हिन्दी' : 'EN'}
                </button>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="lg:hidden p-1 rounded border border-[#E2E8F0] dark:border-[#243244]"
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

          {/* Notifications Drawer */}
          {notifOpen && me && (
            <div className="max-w-md ml-auto mr-6 mt-2 p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#111C2D] shadow-lg space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Notifications</h3>
                <div className="flex items-center gap-3 text-xs">
                  <button type="button" onClick={markAllRead} className="text-[#059669] dark:text-[#00E69C] hover:underline">
                    Mark all read
                  </button>
                  <button type="button" onClick={() => setNotifOpen(false)} aria-label="Close notifications">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {me.notifications.length === 0 ? (
                <p className="text-xs text-[#475569] dark:text-[#94A3B8]">No notifications yet.</p>
              ) : (
                <ul className="space-y-2 max-h-56 overflow-y-auto">
                  {me.notifications.map((n) => (
                    <li key={n.id} className={`p-2.5 rounded-lg border text-xs ${n.isRead ? 'border-[#E2E8F0] dark:border-[#243244] opacity-75' : 'border-[#059669]/40 bg-[#059669]/5'}`}>
                      <div className="font-semibold">{n.title}</div>
                      <p className="text-[#475569] dark:text-[#94A3B8] mt-0.5">{n.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-[#0B1220] h-full flex flex-col border-r border-[#E2E8F0] dark:border-[#243244] z-10">
            <div className="flex items-center justify-between p-4 border-b border-[#E2E8F0] dark:border-[#243244]">
              <CybersmartLogo />
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="p-2">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {DASHBOARD_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1">
                  <div className="px-2 text-xs font-semibold text-[#64748B]">{group.label}</div>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => {
                          navigate(item.to);
                          setMobileOpen(false);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left hover:bg-[#F1F5F9] dark:hover:bg-[#111C2D]"
                      >
                        <Icon className="w-4 h-4 text-[#059669] dark:text-[#00E69C]" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
              {isStaff && (
                <button
                  type="button"
                  onClick={() => {
                    navigate('/admin');
                    setMobileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-[#0284C7] dark:text-[#38BDF8]"
                >
                  <ShieldAlert className="w-4 h-4" /> Admin Console
                </button>
              )}
            </div>
            <div className="p-4 border-t border-[#E2E8F0] dark:border-[#243244] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="flex-1 py-2 text-xs font-semibold rounded-lg border border-[#E2E8F0] dark:border-[#243244]"
              >
                {language === 'en' ? 'Switch to हिन्दी' : 'Switch to English'}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg border border-[#E2E8F0] dark:border-[#243244]"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grounded Footer */}
      <footer className="border-t border-[#E2E8F0] dark:border-[#243244] bg-white dark:bg-[#0B1220] text-[#475569] dark:text-[#94A3B8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <CybersmartLogo />
            <p className="text-xs leading-relaxed">
              {t.tagline} Completely free, zero-paywall cybersecurity education for students across India. All labs run in safe browser simulations.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="px-2.5 py-1 text-xs rounded border border-[#E2E8F0] dark:border-[#243244] hover:border-[#059669] dark:hover:border-[#00E69C]"
              >
                {language === 'en' ? 'भाषा: हिन्दी' : 'Language: English'}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="px-2.5 py-1 text-xs rounded border border-[#E2E8F0] dark:border-[#243244] hover:border-[#059669] dark:hover:border-[#00E69C]"
              >
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-[#0F172A] dark:text-[#E2E8F0]">Learning & Practice</h3>
            <ul className="space-y-1.5 text-xs">
              <li><Link to="/courses" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Courses</Link></li>
              <li><Link to="/learning-paths" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Career Paths</Link></li>
              <li><Link to="/labs/terminal" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Linux Terminal Simulator</Link></li>
              <li><Link to="/labs/python" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Python Playground</Link></li>
              <li><Link to="/ctf" className="hover:text-[#059669] dark:hover:text-[#00E69C]">CTF Arena</Link></li>
              <li><Link to="/labs/soc" className="hover:text-[#059669] dark:hover:text-[#00E69C]">SOC Analyst Simulator</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-[#0F172A] dark:text-[#E2E8F0]">Tools & Resources</h3>
            <ul className="space-y-1.5 text-xs">
              <li><Link to="/tools" className="hover:text-[#059669] dark:hover:text-[#00E69C]">32 Free Cyber Tools</Link></li>
              <li><Link to="/resources" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Cheat Sheets & Glossary</Link></li>
              <li><Link to="/interview-prep" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Interview Preparation</Link></li>
              <li><Link to="/blog" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Educational Blog</Link></li>
              <li><Link to="/verify-certificate" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Verify Certificate</Link></li>
              <li><Link to="/faq" className="hover:text-[#059669] dark:hover:text-[#00E69C]">FAQ</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-[#0F172A] dark:text-[#E2E8F0]">Trust & Legal</h3>
            <ul className="space-y-1.5 text-xs">
              <li><Link to="/about" className="hover:text-[#059669] dark:hover:text-[#00E69C]">About Cybersmart India</Link></li>
              <li><Link to="/responsible-use" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Responsible Use Policy</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Terms of Service</Link></li>
              <li><Link to="/contact" className="hover:text-[#059669] dark:hover:text-[#00E69C]">Contact & Support</Link></li>
            </ul>
            <p className="text-[11px] pt-2 leading-relaxed">
              Financial cyber fraud in India? Call Helpline <strong className="font-mono text-[#0F172A] dark:text-white">1930</strong> or report at <span className="font-mono">cybercrime.gov.in</span>.
            </p>
          </div>
        </div>
        <div className="border-t border-[#E2E8F0] dark:border-[#243244] py-4 px-4 sm:px-6 text-center text-xs">
          © {new Date().getFullYear()} Cybersmart India · Learn. Practice. Secure. · Educational Platform (Zero Paid Services, Zero AI Chatbots)
        </div>
      </footer>

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-xs font-medium shadow-lg ${
                toast.variant === 'success'
                  ? 'bg-[#0F172A] border-[#22C55E] text-white'
                  : toast.variant === 'error'
                    ? 'bg-[#0F172A] border-[#EF4444] text-white'
                    : 'bg-[#0F172A] border-[#38BDF8] text-white'
              }`}
            >
              <span>{toast.title}</span>
              <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification">
                <X className="w-3.5 h-3.5 opacity-80" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
