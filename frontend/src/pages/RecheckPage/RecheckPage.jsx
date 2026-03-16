import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import Navbar from '../../components/Navbar/Navbar';
import ChipGroup from '../../components/ChipGroup/ChipGroup';
import { updateProfile, updateRecheck } from '../../services/api';
import './RecheckPage.css';

const TAGS = ['First-time category','Gifting for others','Peer pressure','FOMO / Limited stock',
  'Already regret browsing','Planned for 30+ days','Stress shopping'];

const INCOME_OPTIONS = [
  { label: 'Same as before', value: '' },
  { label: '₹0 – ₹15,000',            value: '15000' },
  { label: '₹15,001 – ₹25,000',       value: '25000' },
  { label: '₹25,001 – ₹50,000',       value: '50000' },
  { label: '₹50,001 – ₹1,00,000',     value: '100000' },
  { label: '₹1,00,001 – ₹3,00,000',   value: '300000' },
  { label: '₹3,00,001 – ₹10,00,000',  value: '1000000' },
  { label: '₹10,00,001 – ₹25,00,000', value: '2500000' },
];

export default function RecheckPage() {
  const navigate = useNavigate();
  const { user, setUser, lastPredict, refreshPredictions } = useUser();
  if (!user)        { navigate('/');        return null; }
  if (!lastPredict) { navigate('/predict'); return null; }

  const [phone, setPhone]   = useState(user.phone);
  const [income, setIncome] = useState('');
  const [notes, setNotes]   = useState('');
  const [tags, setTags]     = useState([]);
  const [sent, setSent]     = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      // Update profile if changed
      const profileUpdates = {};
      if (phone  && phone  !== user.phone)  profileUpdates.phone  = phone;
      if (income)                           profileUpdates.income = income;
      if (Object.keys(profileUpdates).length) {
        const updated = await updateProfile(profileUpdates);
        setUser(updated);
      }

      // Update prediction recheck data
      const predId = lastPredict._id;
      if (predId) {
        await updateRecheck(predId, { notes, tags });
      }

      await refreshPredictions();
    } catch (err) {
      console.error('Recheck save error:', err);
    } finally {
      setLoading(false);
      setSent(true);
      setTimeout(() => navigate('/dashboard'), 1800);
    }
  };

  const emailBody = `Hi ${user.fname},\n\nA week ago, you analysed a ${lastPredict.category} purchase worth ₹${(lastPredict.price||0).toLocaleString('en-IN')} on Impulse IQ.\nYour risk score was ${lastPredict.risk}/100.\n\nWe'd love to know — did you go ahead with the purchase? And if yes, how do you feel about it now?\n\nYour response helps us make future predictions more accurate for you.\n\n— The Impulse IQ Team`;

  return (
    <div className="recheck-screen">
      <Navbar showBack backTo="/result" title="Recheck & Profile Update" />
      <div className="page-body">
        <div className="recheck-intro">
          We'll send a follow-up email in <strong>7 days</strong> to check if you went ahead
          with the purchase. Your profile will be saved to the database with any updates.
        </div>

        <div className="card" style={{ marginBottom: '1.2rem' }}>
          <div className="ep-label">Email Preview — Sending to <span style={{ color:'var(--cocoa)', fontWeight:500 }}>{user.email}</span></div>
          <div className="email-meta">
            <p><span className="em-key">From:</span> noreply@impulseiq.in</p>
            <p><span className="em-key">Subject:</span> How did that purchase go? 🛍️</p>
          </div>
          <pre className="email-body-box">{emailBody}</pre>
        </div>

        <div className="card" style={{ marginBottom: '1.2rem' }}>
          <h3 className="rc-heading">Update Your Profile</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="label">Phone</label>
              <input className="input" type="tel" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">Updated Income</label>
              <div className="select-wrap">
                <select className="select" value={income} onChange={e => setIncome(e.target.value)}>
                  {INCOME_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group full">
              <label className="label">Notes about this purchase</label>
              <input className="input" type="text" placeholder="e.g. It was on sale, needed it for work…"
                value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 className="rc-heading">Behavioural Tags</h3>
          <p className="rc-sub">Select anything that applies to this purchase</p>
          <ChipGroup options={TAGS} selected={tags} onSelect={setTags} multi />
        </div>

        {sent
          ? <div className="sent-banner">✓ Saved to database! Redirecting…</div>
          : <button className="btn-primary" onClick={handleConfirm} disabled={loading}>
              {loading ? 'Saving…' : 'Confirm & Schedule Recheck →'}
            </button>
        }
      </div>
    </div>
  );
}
