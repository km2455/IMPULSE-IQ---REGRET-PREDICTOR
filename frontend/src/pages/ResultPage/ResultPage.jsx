import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import Navbar from '../../components/Navbar/Navbar';
import { getRiskLabel } from '../../services/api';
import './ResultPage.css';

export default function ResultPage() {
  const navigate = useNavigate();
  const { lastPredict, user } = useUser();

  if (!user)        { navigate('/');         return null; }
  if (!lastPredict) { navigate('/predict');  return null; }

  const { label, cls } = getRiskLabel(lastPredict.risk);

  return (
    <div className="result-screen">
      <Navbar showBack backTo="/predict" title="Your Result" />
      <div className="page-body">

        <div className="result-hero card">
          <div className={`risk-badge ${cls}`}>{label}</div>
          <div className="risk-score">{lastPredict.risk}</div>
          <div className="risk-label">Impulse Risk Score (out of 100)</div>
        </div>

        <div className="result-grid">
          <div className="card-sm">
            <div className="r-label">Category</div>
            <div className="r-val">{lastPredict.category}</div>
          </div>
          <div className="card-sm">
            <div className="r-label">Purchase Price</div>
            <div className="r-val">₹{lastPredict.price.toLocaleString('en-IN')}</div>
          </div>
          <div className="card-sm">
            <div className="r-label">Mood</div>
            <div className="r-val">{lastPredict.mood}</div>
          </div>
          <div className="card-sm">
            <div className="r-label">Regret Likelihood</div>
            <div className="r-val">{lastPredict.regretPct}</div>
          </div>
          <div className="card-sm">
            <div className="r-label">Sleep</div>
            <div className="r-val">{lastPredict.sleep}h</div>
          </div>
          <div className="card-sm">
            <div className="r-label">Buying Trigger</div>
            <div className="r-val">{lastPredict.trigger}</div>
          </div>
        </div>

        <div className="card advice-card">
          <h3 className="card-heading">AI Recommendation</h3>
          <p className="advice-text">{lastPredict.advice}</p>
        </div>

        <div className="result-actions">
          <button className="btn-primary" onClick={() => navigate('/recheck')}>
            Send Recheck Email & Update Profile →
          </button>
          <button className="btn-ghost" style={{ marginTop: '0.75rem', width: '100%' }}
            onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
