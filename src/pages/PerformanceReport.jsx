import React, { useState, useEffect } from 'react';
import './PerformanceReport.css';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchReportData, getLastInterviewId } from '../api/api';

// ── Sub-components ────────────────────────────────────────────
const MetricCard = ({ title, score, icon, colorHex }) => (
  <div className="glass-panel metric-card">
    <div className="metric-top">
      <div className="metric-icon" style={{ borderColor: `${colorHex}50` }}>
        <span className="material-symbols-outlined" style={{ color: colorHex }}>{icon}</span>
      </div>
      <span className="font-mono text-label-md" style={{ color: colorHex }}>{score}/100</span>
    </div>
    <div>
      <h4 style={{ fontSize: '16px', margin: '0 0 4px 0' }}>{title}</h4>
      <div className="progress-bar-container">
        <div className="progress-bar-fill" style={{ width: `${score}%`, backgroundColor: colorHex }} />
      </div>
    </div>
  </div>
);

const METRIC_COLORS = {
  'Technical Knowledge': 'var(--secondary)',
  'System Design':       'var(--primary)',
  'Problem Solving':     'var(--primary-container)',
  'Behavioral':          'var(--tertiary)',
};

const scoreColor = (score) => {
  if (score >= 8) return 'var(--secondary)';
  if (score >= 5) return 'var(--tertiary)';
  return '#ffb4ab';
};

const QuestionCard = ({ number, question, category, difficulty, aiScore, userAnswer, feedback, idealPoints }) => {
  const color = scoreColor(aiScore);
  return (
    <div className="glass-panel question-card">
      <div className="q-header">
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
          <div className="q-number" style={{ color: 'var(--primary)' }}>Q{number}</div>
          <div>
            <h4 style={{ fontSize: '18px', margin: '0 0 8px 0', lineHeight: '1.4' }}>{question}</h4>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {category && (
                <span className="role-badge" style={{ fontSize: '10px', margin: 0, borderColor: 'rgba(0,240,255,0.3)', color: 'var(--secondary)', backgroundColor: 'rgba(0,240,255,0.08)' }}>
                  {category}
                </span>
              )}
              {difficulty && (
                <span className="role-badge" style={{ fontSize: '10px', margin: 0, borderColor: 'rgba(255,180,171,0.3)', color: '#ffb4ab', backgroundColor: 'rgba(255,180,171,0.08)' }}>
                  {difficulty}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="q-score-box">
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--on-surface-variant)' }}>AI Score</span>
          <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--glass-stroke)' }} />
          <span style={{ fontSize: '24px', fontWeight: '600', color }}>{aiScore}/10</span>
        </div>
      </div>

      <div className="q-body">
        <div>
          <div className="q-section-title" style={{ color: 'var(--on-surface-variant)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>record_voice_over</span> Your Answer
          </div>
          <div className="user-answer-box">"{userAnswer}"</div>
        </div>

        <div>
          <div className="q-section-title" style={{ color: 'var(--tertiary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>model_training</span> Constructive Feedback
          </div>
          <div className="feedback-box" style={{ borderColor: color }}>{feedback}</div>

          {idealPoints?.length > 0 && (
            <>
              <div className="q-section-title" style={{ color: 'var(--primary)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check_circle</span> Ideal Answer Highlights
              </div>
              <ul className="ideal-answer-list">
                {idealPoints.map((point, idx) => (
                  <li key={idx}>
                    <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: '18px', marginTop: '2px' }}>
                      arrow_right
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ── Performance Report ─────────────────────────────────────────
export default function PerformanceReport() {
  const navigate = useNavigate();

  // Support both /report (uses last interview) and /report/:id (explicit)
  const { interviewId: paramId } = useParams();
  const interviewId = paramId ?? getLastInterviewId();

  const [report, setReport]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    if (!interviewId) {
      navigate('/dashboard');
      return;
    }

    fetchReportData(interviewId)
      .then(setReport)
      .catch((err) => {
        if (err.message.includes('authenticated')) {
          navigate('/auth');
        } else {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, [interviewId]);

  // Loading skeleton
  if (loading) {
    return (
      <div className="report-layout bg-grid-pattern" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <p style={{ color: 'var(--on-surface-variant)' }}>Loading report…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="report-layout bg-grid-pattern" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: '#ffb4ab', marginBottom: '16px' }}>{error}</p>
          <Link to="/dashboard" className="btn btn-outline">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="report-layout bg-grid-pattern">

      {/* Sidebar Navigation */}
      <nav className="sidebar" style={{ display: 'flex' }}>
        <div className="sidebar-header">
          <div className="sidebar-logo">IA</div>
          <div>
            <div className="sidebar-brand">InterviewAI</div>
            <div style={{ fontSize: '12px', color: 'var(--on-surface-variant)' }}>Pro Account</div>
          </div>
        </div>

        <div className="nav-menu">
          <Link to="/dashboard" className="nav-item">
            <span className="material-symbols-outlined">dashboard</span> Home
          </Link>
          <Link to="/interviews" className="nav-item">
            <span className="material-symbols-outlined">video_chat</span> Interviews
          </Link>
          <Link to="/report" className="nav-item active">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>leaderboard</span> Analytics
          </Link>
          <a href="#" className="nav-item">
            <span className="material-symbols-outlined">menu_book</span> Resources
          </a>
          <a href="#" className="nav-item">
            <span className="material-symbols-outlined">settings</span> Settings
          </a>
        </div>

        <Link
          to="/onboarding"
          className="btn btn-primary"
          style={{ marginTop: 'auto', marginBottom: '24px', justifyContent: 'center', textDecoration: 'none' }}
        >
          <span className="material-symbols-outlined">play_arrow</span> Start Mock Interview
        </Link>
      </nav>

      {/* Main Content Area */}
      <main className="report-main">

        {/* Page Header */}
        <header className="report-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="role-badge">{report.targetRole}</span>
              <span style={{ fontSize: '12px', color: 'var(--on-surface-variant)' }}>
                • Completed {report.completedAt ? new Date(report.completedAt).toLocaleDateString() : '—'}
              </span>
            </div>
            <h1 style={{ fontSize: '32px', margin: 0 }}>Performance Report</h1>
          </div>
          <div className="header-actions">
            <button className="btn btn-outline" style={{ padding: '8px 16px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>download</span> Export PDF
            </button>
            <button className="btn btn-primary" style={{ padding: '8px 16px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>share</span> Share Results
            </button>
          </div>
        </header>

        {/* Bento Grid */}
        <div className="bento-grid">

          {/* Radial Chart */}
          <div className="glass-panel score-widget" style={{ boxShadow: '0 0 20px rgba(0, 240, 255, 0.05)' }}>
            <div className="score-widget-title">Overall Score</div>
            <div className="radial-chart-container">
              <svg viewBox="0 0 36 36" className="circular-chart">
                <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path
                  className="circle"
                  strokeDasharray={`${report.overallScore}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="score-text-overlay">
                <span className="score-large">{report.overallScore}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: 'var(--on-surface-variant)' }}>/ 100</span>
              </div>
            </div>
            <div style={{ color: 'var(--tertiary)', fontSize: '18px', fontWeight: '500', marginBottom: '4px' }}>
              {report.overallScore >= 80 ? 'Strong Performer' : report.overallScore >= 60 ? 'On Track' : 'Needs Practice'}
            </div>
          </div>

          {/* Metrics Sub-Grid */}
          <div className="metrics-grid">
            {report.metrics.map((m) => (
              <MetricCard
                key={m.title}
                title={m.title}
                score={m.score}
                icon={m.icon}
                colorHex={METRIC_COLORS[m.title] ?? 'var(--primary)'}
              />
            ))}
          </div>

          {/* Action Plan Banner */}
          <div className="glass-panel action-plan-banner">
            <div>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', margin: '0 0 8px 0' }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--tertiary)' }}>tips_and_updates</span>
                Recommended Next Steps
              </h3>
              <p style={{ color: 'var(--on-surface-variant)', margin: 0 }}>
                Focus on the categories where your score is below 70 to improve faster.
              </p>
            </div>
            <Link
              to="/onboarding"
              className="btn btn-outline"
              style={{ borderColor: 'rgba(0, 219, 233, 0.3)', color: 'var(--tertiary)', backgroundColor: 'rgba(0, 219, 233, 0.1)', whiteSpace: 'nowrap', textDecoration: 'none' }}
            >
              Practice Again <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_forward</span>
            </Link>
          </div>
        </div>

        {/* Question Breakdown */}
        <section className="breakdown-section">
          <h3 style={{ color: 'white' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--primary)' }}>analytics</span>
            Question Breakdown
          </h3>

          <div className="question-list">
            {report.questions.map((q) => (
              <QuestionCard
                key={q.number}
                number={q.number}
                question={q.question}
                category={q.category}
                difficulty={q.difficulty}
                aiScore={q.aiScore}
                userAnswer={q.userAnswer}
                feedback={q.feedback}
                idealPoints={q.idealPoints}
              />
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}