import React, { useState } from 'react';
import './Onboarding.css';
import { useNavigate } from 'react-router-dom';
import { saveOnboardingProfile, uploadResume, startInterview } from '../api/api';

const experienceLabels = [
  'Junior (0-2 yrs)',
  'Mid-Level (3-5 yrs)',
  'Senior (5-8 yrs)',
  'Lead (8-12 yrs)',
  'Principal (12+ yrs)',
];

const availableSkills = ['React', 'Spring Boot', 'MySQL', 'Java', 'AWS', 'Python', 'Node.js', 'Docker'];

// Maps dropdown value → display string sent to the backend
const roleMap = {
  frontend:   'Frontend Software Engineer',
  backend:    'Backend Software Engineer',
  fullstack:  'Fullstack Developer',
  data:       'Data Scientist',
  product:    'Product Manager',
};

export default function Onboarding() {
  const navigate = useNavigate();

  // ── Form state ────────────────────────────────────────────
  const [targetRole, setTargetRole]         = useState('fullstack');
  const [experienceLevel, setExperienceLevel] = useState(2);
  const [selectedSkills, setSelectedSkills] = useState(new Set(['React', 'Spring Boot', 'MySQL', 'Java']));
  const [resumeFile, setResumeFile]         = useState(null);

  // ── UI state ──────────────────────────────────────────────
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [statusMsg, setStatusMsg]   = useState('');

  // ── Skill toggle ──────────────────────────────────────────
  const handleSkillToggle = (skill) => {
    const next = new Set(selectedSkills);
    if (next.has(skill)) {
      next.delete(skill);
    } else {
      if (next.size < 5) next.add(skill);
    }
    setSelectedSkills(next);
  };

  // ── Resume drag-and-drop ──────────────────────────────────
  const handleDragOver  = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop      = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) setResumeFile(file);
  };
  const handleFilePick = (e) => {
    const file = e.target.files[0];
    if (file) setResumeFile(file);
  };

  // ── Continue: save profile → optional resume → start interview ──
  const handleContinue = async () => {
    setError('');
    setLoading(true);

    try {
      const role   = roleMap[targetRole] || targetRole;
      const skills = Array.from(selectedSkills);

      // 1. Save profile to backend
      setStatusMsg('Saving profile…');
      await saveOnboardingProfile(role, experienceLevel, skills);

      // 2. Upload resume if one was provided
      if (resumeFile) {
        setStatusMsg('Processing resume…');
        await uploadResume(resumeFile);
      }

      // 3. Start the interview session — backend returns the first question
      setStatusMsg('Starting interview…');
      await startInterview(role, experienceLevel, skills);

      // sessionStorage now has { interviewId, questionId, questionText, … }
      navigate('/interview');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setStatusMsg('');
    }
  };

  const handleSkip = () => navigate('/dashboard');

  return (
    <div className="onboarding-layout bg-grid-pattern">
      <header className="onboarding-header">
        <span
          className="material-symbols-outlined text-ai-glow-cyan"
          style={{ fontVariationSettings: "'FILL' 1", marginRight: '8px' }}
        >
          graphic_eq
        </span>
        InterviewAI
      </header>

      <div className="glass-panel onboarding-card">
        <div style={{
          position: 'absolute', top: '-100px', right: '-100px',
          width: '256px', height: '256px',
          backgroundColor: 'var(--ai-glow-cyan)', borderRadius: '50%',
          filter: 'blur(100px)', opacity: '0.1', pointerEvents: 'none',
        }} />

        {/* Progress Stepper */}
        <div className="stepper-container">
          <div className="stepper-track" />
          <div className="stepper-fill" style={{ width: '33%' }} />
          <div className="step active">
            <div className="step-circle">1</div>
            <div className="step-label">Profile</div>
          </div>
          <div className="step">
            <div className="step-circle">2</div>
            <div className="step-label">Preferences</div>
          </div>
          <div className="step">
            <div className="step-circle">3</div>
            <div className="step-label">Calibrate</div>
          </div>
        </div>

        <div className="onboarding-title">
          <h1>Configure Your AI Interviewer</h1>
          <p>Let's tailor the simulation to your target role and experience.</p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="auth-alert auth-alert-error" style={{ marginBottom: '16px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>error</span>
            {error}
          </div>
        )}

        <form className="form-section" onSubmit={(e) => e.preventDefault()}>

          {/* Target Role */}
          <div className="input-group">
            <label>Target Job Role</label>
            <div className="select-wrapper">
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                disabled={loading}
              >
                <option value="" disabled>Select a role…</option>
                <option value="frontend">Frontend Software Engineer</option>
                <option value="backend">Backend Software Engineer</option>
                <option value="fullstack">Fullstack Developer</option>
                <option value="data">Data Scientist</option>
                <option value="product">Product Manager</option>
              </select>
              <span className="material-symbols-outlined">expand_more</span>
            </div>
          </div>

          {/* Experience Level */}
          <div className="input-group">
            <div className="slider-header">
              <label>Experience Level</label>
              <span className="slider-value">{experienceLabels[experienceLevel - 1]}</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(parseInt(e.target.value))}
              disabled={loading}
            />
            <div className="slider-labels">
              <span>Junior</span><span>Mid</span><span>Senior</span><span>Lead</span><span>Principal</span>
            </div>
          </div>

          {/* Core Technologies */}
          <div className="input-group">
            <label>
              Core Technologies{' '}
              <span style={{ color: 'var(--on-surface-variant)', fontSize: '12px' }}>
                (Select up to 5)
              </span>
            </label>
            <div className="skills-container">
              {availableSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  className={`skill-chip ${selectedSkills.has(skill) ? 'active' : ''}`}
                  onClick={() => handleSkillToggle(skill)}
                  disabled={loading}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>

          {/* Resume Upload */}
          <div className="input-group">
            <label>
              Resume / CV Context{' '}
              <span style={{ color: 'var(--on-surface-variant)', fontSize: '12px' }}>
                (Optional, improves AI questions)
              </span>
            </label>
            <div
              className={`dropzone ${isDragging ? 'dragging' : ''} ${resumeFile ? 'has-file' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="dropzone-icon">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>
                  {resumeFile ? 'description' : 'upload_file'}
                </span>
              </div>

              {resumeFile ? (
                <>
                  <h3 style={{ fontSize: '14px', margin: '0 0 4px 0', color: 'var(--primary)' }}>
                    {resumeFile.name}
                  </h3>
                  <p style={{ fontSize: '12px', color: 'var(--on-surface-variant)', margin: '0 0 16px 0' }}>
                    {(resumeFile.size / 1024).toFixed(1)} KB — ready to upload
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '8px 16px' }}
                    onClick={() => setResumeFile(null)}
                    disabled={loading}
                  >
                    Remove
                  </button>
                </>
              ) : (
                <>
                  <h3 style={{ fontSize: '14px', margin: '0 0 4px 0' }}>Drag and drop your resume here</h3>
                  <p style={{ fontSize: '12px', color: 'var(--on-surface-variant)', margin: '0 0 16px 0' }}>
                    PDF, DOCX up to 10MB
                  </p>
                  <label className="btn btn-outline" style={{ padding: '8px 16px', cursor: 'pointer' }}>
                    Browse Files
                    <input
                      type="file"
                      accept=".pdf,.docx"
                      style={{ display: 'none' }}
                      onChange={handleFilePick}
                      disabled={loading}
                    />
                  </label>
                </>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="actions-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleSkip}
              disabled={loading}
            >
              Skip for now
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleContinue}
              disabled={loading}
            >
              {loading ? (
                statusMsg || 'Please wait…'
              ) : (
                <>
                  Continue
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_forward</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}