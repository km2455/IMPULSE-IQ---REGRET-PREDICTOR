import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import Navbar from '../../components/Navbar/Navbar';
import ChipGroup from '../../components/ChipGroup/ChipGroup';
import { calculateRiskLocally, getRegretPct, getAdvice, savePrediction } from '../../services/api';
import './PredictPage.css';

const MOODS      = ['😌 Stressed','😐 Neutral','🤩 Excited','😊 Happy','😢 Sad','😰 Anxious','😏 Content','😑 Bored'];
const CATEGORIES = ['Clothes','Electronics','Books','Food','Gadgets','Beauty','Sports','Home','Travel','Health'];
const TRIGGERS   = ['Saw it online','Sale / Discount','Friend recommended','Ad / Influencer','Long-term plan','Emotional state'];
const DAYS       = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export default function PredictPage() {
  const navigate = useNavigate();
  const { user, setLastPredict, addPrediction } = useUser();
  if (!user) { navigate('/'); return null; }

  const [price, setPrice]     = useState('');
  const [category, setCategory] = useState('');
  const [mood, setMood]       = useState('');
  const [sleep, setSleep]     = useState(7);
  const [score, setScore]     = useState(5);
  const [day, setDay]         = useState('Monday');
  const [trigger, setTrigger] = useState('Saw it online');
  const [err, setErr]         = useState('');
  const [loading, setLoading] = useState(false);

  const moodClean = mood.replace(/[^\w ]/g, '').trim().split(' ').pop();

  const handleCalc = async () => {
    if (!price || !category || !mood) { setErr('Please fill in price, category, and select a mood.'); return; }
    setErr(''); setLoading(true);

    const income = parseInt(user.income) || 50000;
    const risk   = calculateRiskLocally({ price: parseFloat(price), income, impulse_score: score, mood: moodClean, sleep_hours: sleep, trigger });
    const regretPct = getRegretPct(risk);
    const advice    = getAdvice(risk, moodClean, sleep, trigger);

    const payload = {
      category, price: parseFloat(price),
      mood: moodClean, sleep, impulseScore: score, day, trigger,
      risk, regretPct, advice,
    };

    try {
      const saved = await savePrediction(payload);
      setLastPredict(saved);
      addPrediction(saved);
    } catch {
      // fallback: use local object
      const local = { ...payload, _id: Date.now(), createdAt: new Date().toISOString() };
      setLastPredict(local);
      addPrediction(local);
    } finally {
      setLoading(false);
      navigate('/result');
    }
  };

  return (
    <div className="predict-screen">
      <Navbar showBack backTo="/dashboard" title="Purchase Analysis" />
      <div className="page-body">

        <div className="card" style={{ marginBottom: '1.2rem' }}>
          <h3 className="card-heading">Purchase Details</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="label">Item Price (₹)</label>
              <input className="input" type="number" placeholder="e.g. 2500" min="0"
                value={price} onChange={e => setPrice(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">Category</label>
              <div className="select-wrap">
                <select className="select" value={category} onChange={e => setCategory(e.target.value)}>
                  <option value="">Select</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '1.2rem' }}>
          <h3 className="card-heading">How are you feeling right now?</h3>
          <div className="form-group" style={{ marginBottom: '1.2rem' }}>
            <label className="label">Mood</label>
            <ChipGroup options={MOODS} selected={mood} onSelect={setMood} />
          </div>
          <div className="form-group">
            <label className="label">Sleep last night: <strong>{sleep}h</strong></label>
            <input type="range" min="3" max="10" step="1" value={sleep}
              onChange={e => setSleep(parseInt(e.target.value))}
              style={{ width: '100%', marginTop: '8px' }} />
          </div>
        </div>

        <div className="card" style={{ marginBottom: '1.2rem' }}>
          <h3 className="card-heading">Context</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="label">Day of Week</label>
              <div className="select-wrap">
                <select className="select" value={day} onChange={e => setDay(e.target.value)}>
                  {DAYS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="label">Buying Trigger</label>
              <div className="select-wrap">
                <select className="select" value={trigger} onChange={e => setTrigger(e.target.value)}>
                  {TRIGGERS.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group full">
              <label className="label">Impulse Urge (1 = very planned → 10 = completely impulsive): <strong>{score}</strong></label>
              <input type="range" min="1" max="10" step="1" value={score}
                onChange={e => setScore(parseInt(e.target.value))}
                style={{ width: '100%', marginTop: '8px' }} />
            </div>
          </div>
        </div>

        {err && <p className="err-msg">{err}</p>}
        <button className="btn-primary" onClick={handleCalc} disabled={loading}>
          {loading ? 'Calculating…' : 'Calculate Risk Score →'}
        </button>
      </div>
    </div>
  );
}
