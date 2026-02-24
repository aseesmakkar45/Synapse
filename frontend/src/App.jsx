// src/App.jsx
import { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import SplashScreen from './screens/SplashScreen.jsx';
import DashboardOverview from './screens/DashboardOverview.jsx';
import PastAnalyses from './screens/PastAnalyses.jsx';
import HeatmapViewer from './screens/HeatmapViewer.jsx';
import CVTracker from './screens/CVTracker.jsx';
import MLAnalytics from './screens/MLAnalytics.jsx';
import StrategyCards from './screens/StrategyCards.jsx';
import FieldPlacement from './screens/FieldPlacement.jsx';
import MetricsPanel from './screens/MetricsPanel.jsx';
import VideoPlayer from './screens/VideoPlayer.jsx';
import { SESSION_STATES, resetSession } from './store/sessionSlice';

// ── Navigation config ──────────────────────────────────────────
const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'grid', end: true, alwaysVisible: true },
  { to: '/history', label: 'Past Analyses', icon: 'clock', alwaysVisible: true },
  { to: '/heatmap', label: 'Heatmap', icon: 'layers' },
  { to: '/tracker', label: 'Player Tracker', icon: 'users' },
  { to: '/analytics', label: 'Insights', icon: 'bar-chart' },
  { to: '/metrics', label: 'Metrics', icon: 'activity' },
  { to: '/strategy', label: 'Strategy Cards', icon: 'credit-card' },
  { to: '/placement', label: 'Field Placement', icon: 'map-pin' },
];

// ── Simple SVG icons ───────────────────────────────────────────
function Icon({ name, size = 18 }) {
  const icons = {
    'grid': <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
    'clock': <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>,
    'layers': <><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></>,
    'users': <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
    'bar-chart': <><line x1="12" y1="20" x2="12" y2="10" /><line x1="18" y1="20" x2="18" y2="4" /><line x1="6" y1="20" x2="6" y2="16" /></>,
    'activity': <><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></>,
    'credit-card': <><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></>,
    'map-pin': <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></>,
    'refresh': <><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name] || null}
    </svg>
  );
}

// ── Route guard ────────────────────────────────────────────────
function ProtectedRoute({ children }) {
  const status = useSelector((s) => s.session.status);
  if (status !== SESSION_STATES.ANALYZED) {
    return <Navigate to="/" replace />;
  }
  return children;
}

// ── Sidebar ────────────────────────────────────────────────────
function Sidebar() {
  const dispatch = useDispatch();
  const status = useSelector((s) => s.session.status);
  const isAnalyzed = status === SESSION_STATES.ANALYZED;

  return (
    <aside className="w-60 min-h-screen flex flex-col py-5 px-3 shrink-0"
      style={{ background: 'var(--bg-surface)', borderRight: '1px solid var(--border-subtle)' }}>
      <div className="px-3 mb-6">
        <h1 className="text-lg font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
          CricSense<span style={{ color: 'var(--accent-blue)' }}>AI</span>
        </h1>
        <p className="text-caption mt-0.5">Fielding Analytics Platform</p>
      </div>

      <nav className="flex flex-col gap-0.5 flex-1">
        {NAV_ITEMS.map(({ to, label, icon, end, alwaysVisible }) => {
          const isLocked = !alwaysVisible && !isAnalyzed;
          if (isLocked) return null;
          return (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${isActive
                  ? 'nav-active'
                  : 'nav-inactive'
                }`
              }
            >
              <Icon name={icon} size={16} />
              <span>{label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 px-1 space-y-2">
        {isAnalyzed && (
          <button onClick={() => dispatch(resetSession())}
            className="btn-ghost w-full flex items-center gap-2 text-xs px-3 py-2 rounded-lg"
            style={{ border: '1px solid var(--border-default)', color: 'var(--text-muted)' }}>
            <Icon name="refresh" size={14} />
            Start New Analysis
          </button>
        )}
        <div className="card p-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-1.5 h-1.5 rounded-full"
              style={{ background: isAnalyzed ? 'var(--accent-green)' : 'var(--accent-amber)' }} />
            <span className="font-medium" style={{ color: isAnalyzed ? 'var(--accent-green)' : 'var(--accent-amber)' }}>
              {isAnalyzed ? 'Analysis Ready' : 'Awaiting Data'}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .nav-active {
          background: var(--accent-blue-muted);
          color: var(--accent-blue);
        }
        .nav-inactive {
          color: var(--text-secondary);
        }
        .nav-inactive:hover {
          background: var(--bg-hover);
          color: var(--text-primary);
        }
      `}</style>
    </aside>
  );
}

// ── Top bar ────────────────────────────────────────────────────
function TopBar() {
  const status = useSelector((s) => s.session.status);
  const file = useSelector((s) => s.session.uploadedFile);

  return (
    <header className="h-12 flex items-center px-6 justify-between shrink-0 z-10"
      style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-base)' }}>
      <div className="text-body">Cricket Fielding Analytics</div>
      <div className="flex items-center gap-3">
        {file && <span className="text-caption">{file.name}</span>}
        <span className={`pill ${status === SESSION_STATES.ANALYZED ? 'pill-green' : 'pill-amber'}`}>
          {status === SESSION_STATES.ANALYZED ? 'ANALYZED' :
            status === SESSION_STATES.PROCESSING ? 'PROCESSING' :
              status === SESSION_STATES.UPLOADING ? 'UPLOADING' : 'NO DATA'}
        </span>
      </div>
    </header>
  );
}

// ── App ────────────────────────────────────────────────────────
export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
    window.history.replaceState(null, '', '/');
  }, []);

  return (
    <>
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
      <BrowserRouter>
        <div className={`flex min-h-screen app-bg transition-opacity duration-500 ${showSplash ? 'opacity-0' : 'opacity-100'}`}>
          <Sidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <TopBar />
            <main className="flex-1 overflow-auto p-6">
              <AnimatePresence mode="wait">
                <Routes>
                  <Route path="/" element={<DashboardOverview />} />
                  <Route path="/history" element={<PastAnalyses />} />
                  <Route path="/heatmap" element={<ProtectedRoute><HeatmapViewer /></ProtectedRoute>} />
                  <Route path="/tracker" element={<ProtectedRoute><CVTracker /></ProtectedRoute>} />
                  <Route path="/analytics" element={<ProtectedRoute><MLAnalytics /></ProtectedRoute>} />
                  <Route path="/metrics" element={<ProtectedRoute><MetricsPanel /></ProtectedRoute>} />
                  <Route path="/strategy" element={<ProtectedRoute><StrategyCards /></ProtectedRoute>} />
                  <Route path="/placement" element={<ProtectedRoute><FieldPlacement /></ProtectedRoute>} />
                  <Route path="/video/:videoId" element={<ProtectedRoute><VideoPlayer /></ProtectedRoute>} />
                </Routes>
              </AnimatePresence>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </>
  );
}
