const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// ── Token helpers ──
export const getToken  = ()        => localStorage.getItem('iq_token');
export const setToken  = (token)   => localStorage.setItem('iq_token', token);
export const clearToken = ()       => localStorage.removeItem('iq_token');

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`,
});

// ── Auth ──
export async function registerUser(data) {
  const res = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Registration failed');
  setToken(json.token);
  return json.user;
}

export async function loginUser(email, password) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Login failed');
  setToken(json.token);
  return json.user;
}

export async function fetchMe() {
  const res = await fetch(`${BASE}/api/auth/me`, { headers: authHeaders() });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json.user;
}

export async function updateProfile(data) {
  const res = await fetch(`${BASE}/api/auth/update`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json.user;
}

export async function changePassword(currentPassword, newPassword) {
  const res = await fetch(`${BASE}/api/auth/change-password`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json;
}

// ── Predictions ──
export async function savePrediction(data) {
  const res = await fetch(`${BASE}/api/predictions`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json.prediction;
}

export async function fetchPredictions() {
  const res = await fetch(`${BASE}/api/predictions`, { headers: authHeaders() });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json.predictions;
}

export async function updateRecheck(id, data) {
  const res = await fetch(`${BASE}/api/predictions/${id}/recheck`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json.prediction;
}

export async function fetchStats() {
  const res = await fetch(`${BASE}/api/predictions/stats/summary`, { headers: authHeaders() });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message);
  return json;
}

// ── Local risk calculation (fallback) ──
export function calculateRiskLocally({ price, income, impulse_score, mood, sleep_hours, trigger }) {
  let risk = impulse_score * 8;
  const moodBoost = {
    Stressed:18, Bored:14, Anxious:16, Sad:12,
    Neutral:0, Content:-8, Happy:-5, Excited:-10,
  };
  risk += moodBoost[mood] || 0;
  if (sleep_hours < 5) risk += 15;
  if (sleep_hours >= 8) risk -= 8;
  if (price > income * 0.3) risk += 12;
  if (trigger === 'Sale / Discount') risk += 8;
  if (trigger === 'Long-term plan') risk -= 18;
  if (trigger === 'Ad / Influencer') risk += 12;
  return Math.min(100, Math.max(5, Math.round(risk)));
}

export function getRiskLabel(score) {
  if (score > 70) return { label: 'High Risk',     cls: 'risk-high' };
  if (score > 45) return { label: 'Moderate Risk', cls: 'risk-med'  };
  return { label: 'Low Risk', cls: 'risk-low' };
}

export function getRegretPct(risk) {
  if (risk > 70) return '72%';
  if (risk > 45) return '41%';
  return '18%';
}

export function getAdvice(risk, mood, sleep, trigger) {
  if (risk > 70)
    return `Your current state — ${mood.toLowerCase()} mood, ${sleep}h sleep, triggered by "${trigger}" — strongly indicates an impulsive decision. Wait 48 hours before purchasing.`;
  if (risk > 45)
    return `There's a moderate impulse signal. Your ${mood.toLowerCase()} mood may be influencing urgency. Sleep on it tonight.`;
  return `This looks like a considered purchase. Low impulsiveness with a reasonable price-to-income ratio. Proceed with confidence.`;
}
