// src/services/api.js
// ============================================================
// Real API layer — connects to Spring Boot backend at BASE_URL.
// All protected endpoints send the JWT stored in localStorage.
// ============================================================

const BASE_URL = 'http://localhost:8080';

// ── Token helpers ────────────────────────────────────────────
export const saveToken  = (token) => localStorage.setItem('jwt_token', token);
export const getToken   = ()      => localStorage.getItem('jwt_token');
export const clearToken = ()      => localStorage.removeItem('jwt_token');
export const isLoggedIn = ()      => !!getToken();

// ── Active interview state (persisted across page navigations) ─
export const saveInterviewState = (state) =>
  sessionStorage.setItem('active_interview', JSON.stringify(state));

export const getInterviewState = () => {
  const raw = sessionStorage.getItem('active_interview');
  return raw ? JSON.parse(raw) : null;
};

export const clearInterviewState = () =>
  sessionStorage.removeItem('active_interview');

export const saveLastInterviewId = (id) =>
  localStorage.setItem('last_interview_id', String(id));

export const getLastInterviewId = () =>
  localStorage.getItem('last_interview_id');

// ── Core fetch wrapper ────────────────────────────────────────
/**
 * Makes a fetch request to BASE_URL + path.
 * - Adds Authorization header automatically for protected routes.
 * - Throws an Error with the server's message on non-2xx status.
 */
async function request(path, { method = 'GET', body, auth = true, isFormData = false } = {}) {
  const headers = {};

  if (auth) {
    const token = getToken();
    if (!token) throw new Error('Not authenticated. Please log in again.');
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  // No content — success with nothing to parse
  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // Spring validation errors come back as { message: "..." } or { errors: [...] }
    const message =
      data?.message ||
      (data?.errors ? Object.values(data.errors).join(', ') : null) ||
      `Request failed: ${res.status} ${res.statusText}`;
    throw new Error(message);
  }

  return data;
}

// ── Auth ──────────────────────────────────────────────────────

/**
 * POST /api/auth/login
 * Returns: { token, userId, name, email }
 * Automatically saves the JWT.
 */
export const login = async (email, password) => {
  const data = await request('/api/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });
  saveToken(data.token);
  localStorage.setItem('user_name', data.name);
  return data;
};

/**
 * POST /api/auth/register
 * Returns: { token, userId, name, email }
 * Automatically saves the JWT.
 */
export const register = async (name, email, password) => {
  const data = await request('/api/auth/register', {
    method: 'POST',
    body: { name, email, password },
    auth: false,
  });
  saveToken(data.token);
  localStorage.setItem('user_name', data.name);
  return data;
};

/**
 * POST /api/auth/forgot-password
 * Returns: { message }  — always succeeds to prevent email enumeration.
 */
export const forgotPassword = async (email) => {
  return request('/api/auth/forgot-password', {
    method: 'POST',
    body: { email },
    auth: false,
  });
};

export const logout = () => {
  clearToken();
  clearInterviewState();
  localStorage.removeItem('user_name');
  localStorage.removeItem('last_interview_id');
};

// ── Dashboard ────────────────────────────────────────────────

/**
 * GET /api/dashboard/stats
 * Returns: { totalInterviews, averageScore, userName, recentActivity[] }
 */
export const fetchDashboardStats = () => request('/api/dashboard/stats');

// ── Onboarding ───────────────────────────────────────────────

/**
 * GET /api/onboarding/profile
 * Returns: { targetRole, experienceLevel, skills[], hasResume }
 */
export const fetchProfile = () => request('/api/onboarding/profile');

/**
 * POST /api/onboarding/profile
 * Body: { targetRole, experienceLevel, skills[] }
 * Returns: { targetRole, experienceLevel, skills[], hasResume }
 */
export const saveOnboardingProfile = (targetRole, experienceLevel, skills) =>
  request('/api/onboarding/profile', {
    method: 'POST',
    body: { targetRole, experienceLevel, skills },
  });

/**
 * POST /api/onboarding/resume  (multipart/form-data)
 * Returns: { message, extractedLength }
 */
export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return request('/api/onboarding/resume', {
    method: 'POST',
    body: formData,
    isFormData: true,
  });
};

/**
 * DELETE /api/onboarding/resume
 */
export const deleteResume = () =>
  request('/api/onboarding/resume', { method: 'DELETE' });

// ── Interview ────────────────────────────────────────────────

/**
 * POST /api/interview/start
 * Body: { targetRole, experienceLevel, skills?, resumeText? }
 * Returns: { interviewId, questionId, questionNumber, totalQuestions,
 *             questionText, category, difficulty }
 * Also saves the active interview state to sessionStorage.
 */
export const startInterview = async (targetRole, experienceLevel, skills = []) => {
  const data = await request('/api/interview/start', {
    method: 'POST',
    body: { targetRole, experienceLevel, skills },
  });
  saveInterviewState({
    interviewId: data.interviewId,
    questionId: data.questionId,
    questionNumber: data.questionNumber,
    totalQuestions: data.totalQuestions,
    questionText: data.questionText,
    category: data.category,
    difficulty: data.difficulty,
  });
  saveLastInterviewId(data.interviewId);
  return data;
};

/**
 * POST /api/interview/{interviewId}/answer/{questionId}
 * Body: { answerText }
 * Returns: { score, feedback, idealPoints[], nextQuestion, interviewComplete }
 * Updates sessionStorage with the next question when not complete.
 */
export const submitAnswer = async (interviewId, questionId, answerText) => {
  const data = await request(
    `/api/interview/${interviewId}/answer/${questionId}`,
    { method: 'POST', body: { answerText } }
  );

  if (!data.interviewComplete && data.nextQuestion) {
    saveInterviewState({
      interviewId,
      questionId: data.nextQuestion.questionId,
      questionNumber: data.nextQuestion.questionNumber,
      totalQuestions: data.nextQuestion.totalQuestions,
      questionText: data.nextQuestion.questionText,
      category: data.nextQuestion.category,
      difficulty: data.nextQuestion.difficulty,
    });
  } else {
    clearInterviewState();
  }

  return data;
};

/**
 * POST /api/interview/{interviewId}/abandon
 * Clears the active session state.
 */
export const abandonInterview = async (interviewId) => {
  await request(`/api/interview/${interviewId}/abandon`, { method: 'POST' });
  clearInterviewState();
};

/**
 * GET /api/interview/history
 * Returns: InterviewSummary[]
 */
export const fetchInterviewHistory = () => request('/api/interview/history');

// ── Report ───────────────────────────────────────────────────

/**
 * GET /api/report/{interviewId}
 * Returns: { interviewId, targetRole, overallScore, completedAt,
 *             questions[], metrics[] }
 */
export const fetchReportData = (interviewId) =>
  request(`/api/report/${interviewId}`);