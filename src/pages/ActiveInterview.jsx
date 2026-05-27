import React, { useState, useEffect, useRef } from 'react';
import './ActiveInterview.css';
import { useNavigate } from 'react-router-dom';
import { getInterviewState, submitAnswer, abandonInterview } from '../api/api';

export default function ActiveInterview() {
  const navigate   = useNavigate();
  const textareaRef = useRef(null);

  // ── Interview state from sessionStorage (set by Onboarding) ──
  const [interviewState, setInterviewState] = useState(() => getInterviewState());

  // ── Answer and UI state ───────────────────────────────────
  const [answerText, setAnswerText] = useState('');
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  // ── Instant feedback after submit (shown briefly) ─────────
  const [feedback, setFeedback] = useState(null);

  // ── Guard: redirect if no active interview ─────────────────
  useEffect(() => {
    if (!interviewState) {
      navigate('/onboarding');
    }
  }, []);

  // ── Timer ─────────────────────────────────────────────────
  useEffect(() => {
    const id = setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const formatTime = (total) => {
    const m = Math.floor(total / 60).toString().padStart(2, '0');
    const s = (total % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // ── Submit answer ─────────────────────────────────────────
  const handleSubmit = async () => {
    if (!answerText.trim()) return;
    setError('');
    setLoading(true);
    setFeedback(null);

    try {
      const { interviewId, questionId } = interviewState;
      const result = await submitAnswer(interviewId, questionId, answerText.trim());

      if (result.interviewComplete) {
        // Interview done — report page reads interviewId from localStorage
        navigate('/report');
        return;
      }

      // Show brief feedback, then load next question
      setFeedback({
        score: result.score,
        text: result.feedback,
      });

      // After 2 seconds, move to next question
      setTimeout(() => {
        const next = getInterviewState(); // already updated by submitAnswer
        setInterviewState(next);
        setAnswerText('');
        setFeedback(null);
        setSecondsElapsed(0);
        textareaRef.current?.focus();
      }, 2500);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── End / abandon interview ───────────────────────────────
  const handleEndInterview = async () => {
    if (!window.confirm('End the interview? Progress will be saved up to the last submitted answer.')) return;
    try {
      await abandonInterview(interviewState.interviewId);
    } catch (_) {
      // best-effort — navigate regardless
    }
    navigate('/report');
  };

  if (!interviewState) return null;

  const { questionNumber, totalQuestions, questionText, category } = interviewState;

  return (
    <div className="interview-layout">
      <div className="ambient-glow-1" />
      <div className="ambient-glow-2" />

      {/* Top Bar */}
      <header className="top-bar">
        <div className="timer-section">
          <span className="material-symbols-outlined recording-dot">radio_button_checked</span>
          <div className="timer-text">
            <span className="q-count">Question {questionNumber} of {totalQuestions}</span>
            <span className="time-display">{formatTime(secondsElapsed)}</span>
          </div>
        </div>
        <button className="btn-end" onClick={handleEndInterview} disabled={loading}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
          End Interview
        </button>
      </header>

      {/* Main Stage */}
      <main className="main-stage">

        <div className="question-badge">
          <div className="badge-dot" />
          <span className="badge-text">{category || 'General'}</span>
        </div>

        <h1 className="question-title">{questionText}</h1>

        {/* Brief feedback overlay between questions */}
        {feedback && (
          <div className="feedback-toast" style={{
            marginBottom: '16px',
            padding: '12px 16px',
            borderRadius: '8px',
            border: `1px solid ${feedback.score >= 7 ? 'var(--secondary)' : feedback.score >= 4 ? 'var(--tertiary)' : '#ffb4ab'}`,
            backgroundColor: 'rgba(255,255,255,0.04)',
            fontSize: '14px',
            color: 'var(--on-surface-variant)',
          }}>
            <strong style={{ color: feedback.score >= 7 ? 'var(--secondary)' : feedback.score >= 4 ? 'var(--tertiary)' : '#ffb4ab' }}>
              Score: {feedback.score}/10 —
            </strong>
            {' '}{feedback.text}
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div className="auth-alert auth-alert-error" style={{ marginBottom: '16px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>error</span>
            {error}
          </div>
        )}

        <div className="input-box">
          <div className="input-header">
            <span className="input-label">
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>keyboard</span>
              Your Response
            </span>
            <div className="ai-listening">
              <span className="ai-listening-text">AI is listening</span>
              <div className="listening-dots">
                <span /><span /><span />
              </div>
            </div>
          </div>

          <textarea
            ref={textareaRef}
            className="response-area"
            placeholder="Start typing your answer…"
            spellCheck="false"
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            disabled={loading || !!feedback}
            // Ctrl+Enter submits
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit();
            }}
          />

          <div className="input-footer">
            <div className="action-group">
              <button className="btn-icon" title="Switch to Voice" disabled>
                <span className="material-symbols-outlined">mic</span>
              </button>
              <span style={{ fontSize: '11px', color: 'var(--on-surface-variant)' }}>
                Ctrl+Enter to submit
              </span>
            </div>

            <button
              className="btn-submit"
              onClick={handleSubmit}
              disabled={loading || !answerText.trim() || !!feedback}
            >
              {loading ? 'Evaluating…' : 'Submit Answer'}
              {!loading && (
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>send</span>
              )}
            </button>
          </div>
        </div>

      </main>
    </div>
  );
}