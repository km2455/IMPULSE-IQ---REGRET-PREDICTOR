import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { registerUser, loginUser, fetchPredictions } from '../../services/api';
import './LoginPage.css';

const OCCUPATIONS = ['Student','Engineer','Doctor','Teacher','Businessperson',
  'Freelancer','Government Employee','Homemaker','Artist / Creative','Manager','Other'];

const INCOME_OPTIONS = [
  { label: '₹0 – ₹15,000',            value: '15000',   group: 'Lower Income' },
  { label: '₹15,001 – ₹25,000',       value: '25000',   group: 'Lower Income' },
  { label: '₹25,001 – ₹50,000',       value: '50000',   group: 'Lower Income' },
  { label: '₹50,001 – ₹75,000',       value: '75000',   group: 'Middle Income' },
  { label: '₹75,001 – ₹1,00,000',     value: '100000',  group: 'Middle Income' },
  { label: '₹1,00,001 – ₹1,50,000',   value: '150000',  group: 'Middle Income' },
  { label: '₹1,50,001 – ₹2,00,000',   value: '200000',  group: 'Middle Income' },
  { label: '₹2,00,001 – ₹2,50,000',   value: '250000',  group: 'Middle Income' },
  { label: '₹2,50,001 – ₹3,00,000',   value: '300000',  group: 'Middle Income' },
  { label: '₹3,00,001 – ₹5,00,000',   value: '500000',  group: 'Upper Income' },
  { label: '₹5,00,001 – ₹7,50,000',   value: '750000',  group: 'Upper Income' },
  { label: '₹7,50,001 – ₹10,00,000',  value: '1000000', group: 'Upper Income' },
  { label: '₹10,00,001 – ₹15,00,000', value: '1500000', group: 'Upper Income' },
  { label: '₹15,00,001 – ₹20,00,000', value: '2000000', group: 'Upper Income' },
  { label: '₹20,00,001 – ₹25,00,000', value: '2500000', group: 'Upper Income' },
];
const groups = [...new Set(INCOME_OPTIONS.map(o => o.group))];

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUser, setPredictions } = useUser();

  const [tab, setTab]   = useState('login');   // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [err, setErr]   = useState('');

  // Login form
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  // Register form
  const [regForm, setRegForm] = useState({
    fname:'', lname:'', email:'', password:'', confirmPassword:'',
    phone:'', occupation:'', income:'',
  });

  const setL = (k, v) => setLoginForm(p => ({ ...p, [k]: v }));
  const setR = (k, v) => setRegForm(p => ({ ...p, [k]: v }));

  const handleLogin = async () => {
    setErr('');
    if (!loginForm.email || !loginForm.password) { setErr('Please fill in all fields.'); return; }
    setLoading(true);
    try {
      const user  = await loginUser(loginForm.email, loginForm.password);
      const preds = await fetchPredictions();
      setUser(user);
      setPredictions(preds);
      navigate('/dashboard');
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setErr('');
    const { fname,lname,email,password,confirmPassword,phone,occupation,income } = regForm;
    if (!fname||!lname||!email||!password||!phone||!occupation||!income) {
      setErr('Please fill in all fields.'); return;
    }
    if (password !== confirmPassword) { setErr('Passwords do not match.'); return; }
    if (password.length < 6) { setErr('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const user = await registerUser({ fname,lname,email,password,phone,occupation,income });
      setUser(user);
      setPredictions([]);
      navigate('/dashboard');
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="brand">
          <h1>Impulse IQ</h1>
          <p>Understand your buying behaviour</p>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button className={`auth-tab ${tab==='login' ? 'active':''}`} onClick={() => { setTab('login'); setErr(''); }}>
            Sign In
          </button>
          <button className={`auth-tab ${tab==='register' ? 'active':''}`} onClick={() => { setTab('register'); setErr(''); }}>
            Create Account
          </button>
        </div>

        {/* ── LOGIN ── */}
        {tab === 'login' && (
          <div className="form-section">
            <div className="form-group" style={{marginBottom:'1rem'}}>
              <label className="label">Email Address</label>
              <input className="input" type="email" placeholder="ananya@gmail.com"
                value={loginForm.email} onChange={e => setL('email', e.target.value)}
                onKeyDown={e => e.key==='Enter' && handleLogin()} />
            </div>
            <div className="form-group" style={{marginBottom:'0.5rem'}}>
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="••••••••"
                value={loginForm.password} onChange={e => setL('password', e.target.value)}
                onKeyDown={e => e.key==='Enter' && handleLogin()} />
            </div>
            {err && <p className="err-msg">{err}</p>}
            <button className="btn-primary" style={{marginTop:'1.5rem'}} onClick={handleLogin} disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
            <p className="switch-hint">Don't have an account?{' '}
              <span onClick={() => { setTab('register'); setErr(''); }}>Create one</span>
            </p>
          </div>
        )}

        {/* ── REGISTER ── */}
        {tab === 'register' && (
          <div className="form-section">
            <p className="section-label">Personal Details</p>
            <div className="form-grid">
              <div className="form-group">
                <label className="label">First Name</label>
                <input className="input" placeholder="Ananya"
                  value={regForm.fname} onChange={e => setR('fname', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="label">Last Name</label>
                <input className="input" placeholder="Sharma"
                  value={regForm.lname} onChange={e => setR('lname', e.target.value)} />
              </div>
              <div className="form-group full">
                <label className="label">Email Address</label>
                <input className="input" type="email" placeholder="ananya@gmail.com"
                  value={regForm.email} onChange={e => setR('email', e.target.value)} />
              </div>
              <div className="form-group full">
                <label className="label">Phone Number</label>
                <input className="input" type="tel" placeholder="+91 98765 43210"
                  value={regForm.phone} onChange={e => setR('phone', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="label">Password</label>
                <input className="input" type="password" placeholder="Min 6 chars"
                  value={regForm.password} onChange={e => setR('password', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="label">Confirm Password</label>
                <input className="input" type="password" placeholder="Repeat password"
                  value={regForm.confirmPassword} onChange={e => setR('confirmPassword', e.target.value)} />
              </div>
            </div>

            <div className="divider" />
            <p className="section-label">Professional Info</p>
            <div className="form-grid">
              <div className="form-group full">
                <label className="label">Occupation</label>
                <div className="select-wrap">
                  <select className="select" value={regForm.occupation} onChange={e => setR('occupation', e.target.value)}>
                    <option value="">Select occupation</option>
                    {OCCUPATIONS.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group full">
                <label className="label">Average Monthly Income</label>
                <div className="select-wrap">
                  <select className="select" value={regForm.income} onChange={e => setR('income', e.target.value)}>
                    <option value="">Select income range</option>
                    {groups.map(g => (
                      <optgroup key={g} label={g}>
                        {INCOME_OPTIONS.filter(o => o.group===g).map(o => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {err && <p className="err-msg">{err}</p>}
            <button className="btn-primary" style={{marginTop:'1.5rem'}} onClick={handleRegister} disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>
            <p className="switch-hint">Already have an account?{' '}
              <span onClick={() => { setTab('login'); setErr(''); }}>Sign in</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
