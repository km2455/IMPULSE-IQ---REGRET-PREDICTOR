import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import Navbar from '../../components/Navbar/Navbar';
import './HistoryPage.css';

const outcomeColor = {
  'No Regret':       'var(--success)',
  'Regret':          'var(--danger)',
  'Moderate Regret': 'var(--rosewood)',
};

const riskClass = (r) => r > 70 ? 's-high' : r > 45 ? 's-med' : 's-low';

export default function HistoryPage() {
  const navigate = useNavigate();
  const { user, predictions } = useUser();

  if (!user) { navigate('/'); return null; }

  return (
    <div className="history-screen">
      <Navbar showBack backTo="/dashboard" title="Past Predictions" />
      <div className="page-body">

        {predictions.length === 0 && (
          <div className="empty-state">
            <p>No predictions yet.</p>
            <button className="btn-primary" style={{ marginTop: '1rem' }}
              onClick={() => navigate('/predict')}>
              Make your first prediction →
            </button>
          </div>
        )}

        {predictions.map(p => (
          <div key={p.id} className="h-item">
            <div className="h-left">
              <h4>{p.category}{p.item ? ` — ${p.item}` : ''}</h4>
              <p>₹{p.price.toLocaleString('en-IN')} · {p.mood} mood · {p.day}</p>
              <p className="h-meta">
                Trigger: {p.trigger} ·{' '}
                {p.outcome
                  ? <>Outcome: <span style={{ color: outcomeColor[p.outcome] }}>{p.outcome}</span></>
                  : <span style={{ color: 'var(--muted)' }}>Awaiting recheck</span>
                }
              </p>
              <p className="h-date">{p.date}</p>
            </div>
            <div className={`h-score ${riskClass(p.risk)}`}>{p.risk}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
