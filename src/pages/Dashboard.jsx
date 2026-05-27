import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import { Link, useNavigate } from 'react-router-dom';
import { fetchDashboardStats, logout } from '../api/api';

// ── Sub-components (unchanged design) ─────────────────────────
const StatCard = ({ title, value, icon, colorHex }) => (
  <div className="glass-panel stat-card">
    <div className="stat-header">
      <span className="stat-title">{title}</span>
      <div className="icon-box" style={{ backgroundColor: `${colorHex}15`, color: colorHex, borderColor: `${colorHex}40` }}>
        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{icon}</span>
      </div>
    </div>
    <div className="stat-value">{value}</div>
  </div>
);

const ActivityCard = ({ interviewId, role, date, score, colorHex }) => (
  <div className="glass-panel activity-card">
    <div className="activity-header">
      <div>
        <h3 className="activity-role">{role}</h3>
        <p className="activity-meta">{date}</p>
      </div>
      <div className="icon-box" style={{ color: colorHex, backgroundColor: 'rgba(255,255,255,0.03)' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>code</span>
      </div>
    </div>

    <div className="activity-chart">
      <svg viewBox="0 0 36 36" className="circular-chart">
        <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
        <path
          className="circle"
          strokeDasharray={`${score}, 100`}
          style={{ stroke: colorHex }}
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>
      <div className="chart-score">{score}</div>
    </div>

    <div className="activity-footer">
      <Link to={`/report/${interviewId}`} className="review-link" style={{ color: colorHex }}>
        Review <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_forward</span>
      </Link>
    </div>
  </div>
);

// Colour cycle for activity cards (no colour info from backend)
const CARD_COLORS = ['var(--secondary)', 'var(--tertiary)', 'var(--primary)'];

// ── Dashboard ──────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    fetchDashboardStats()
      .then(setStats)
      .catch((err) => {
        if (err.message.includes('authenticated')) {
          navigate('/auth');
        } else {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard-layout bg-grid-pattern">

      {/* Sidebar Navigation */}
      <nav className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">IA</div>
          <div>
            <div className="sidebar-brand">InterviewAI</div>
            <div className="text-variant" style={{ fontSize: '12px' }}>Pro Account</div>
          </div>
        </div>

        <Link to="/onboarding" className="btn btn-primary start-btn">
          <span className="material-symbols-outlined">play_arrow</span> Start Mock Interview
        </Link>

        <div className="nav-menu">
          <Link to="/dashboard" className="nav-item active">
            <span className="material-symbols-outlined">dashboard</span> Home
          </Link>
          <Link to="/activeinterview" className="nav-item"> 
            <span className="material-symbols-outlined">video_chat</span> Interviews
          </Link>
          <Link to="/analytics" className="nav-item">
            <span className="material-symbols-outlined">leaderboard</span> Analytics
          </Link>
          <Link to="/resources" className="nav-item">
            <span className="material-symbols-outlined">menu_book</span> Resources
          </Link>

          <div className="nav-divider" />

          <Link to="/settings" className="nav-item">
            <span className="material-symbols-outlined">settings</span> Settings
          </Link>
          <Link to="/help" className="nav-item">
            <span className="material-symbols-outlined">help</span> Help
          </Link>
        </div>

        <button
          className="nav-item logout-btn"
          style={{ marginTop: 'auto', background: 'transparent', border: 'none', cursor: 'pointer' }}
          onClick={handleLogout}
        >
          <span className="material-symbols-outlined">logout</span> Logout
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="dashboard-main">

        {/* Error state */}
        {error && (
          <div className="auth-alert auth-alert-error" style={{ marginBottom: '24px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>error</span>
            {error}
          </div>
        )}

        {/* Welcome Banner */}
        <div className="glass-panel welcome-banner">
          <div>
            <h1 className="welcome-title">
              Welcome back, {loading ? '…' : stats?.userName ?? 'there'}
            </h1>
            <p className="welcome-subtitle">Ready to crush your next interview? Your AI coach is standing by.</p>
          </div>
          <Link to="/onboarding" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            <span className="material-symbols-outlined">add</span> Start New Mock Interview
          </Link>
        </div>

        {/* Stats Row */}
        <div className="stats-grid">
          <StatCard
            title="Total Interviews"
            value={loading ? '—' : stats?.totalInterviews ?? 0}
            icon="history"
            colorHex="var(--primary)"
          />
          <StatCard
            title="Average Score"
            value={loading ? '—' : `${stats?.averageScore ?? 0}/100`}
            icon="trending_up"
            colorHex="var(--secondary)"
          />
          <StatCard
            title="Practice Hours"
            value={loading ? '—' : '—'}   /* backend doesn't return this yet */
            icon="schedule"
            colorHex="var(--tertiary)"
          />
        </div>

        {/* Recent Activity */}
        <div className="activity-section">
          <div className="section-header-row">
            <h2 className="section-title">Recent Activity</h2>
            <Link to="/interviews" className="view-all-link">View All</Link>
          </div>

          {loading && (
            <p style={{ color: 'var(--on-surface-variant)', fontSize: '14px' }}>Loading activity…</p>
          )}

          {!loading && stats?.recentActivity?.length === 0 && (
            <p style={{ color: 'var(--on-surface-variant)', fontSize: '14px' }}>
              No completed interviews yet.{' '}
              <Link to="/onboarding" style={{ color: 'var(--primary)' }}>Start your first one!</Link>
            </p>
          )}

          {!loading && stats?.recentActivity?.length > 0 && (
            <div className="activity-grid">
              {stats.recentActivity.map((item, idx) => (
                <ActivityCard
                  key={item.interviewId}
                  interviewId={item.interviewId}
                  role={item.role}
                  date={item.completedAt ? new Date(item.completedAt).toLocaleDateString() : '—'}
                  score={item.score}
                  colorHex={CARD_COLORS[idx % CARD_COLORS.length]}
                />
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}