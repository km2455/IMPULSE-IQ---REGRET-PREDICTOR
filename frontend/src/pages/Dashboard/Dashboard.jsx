import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import Navbar from '../../components/Navbar/Navbar';
import StatCard from '../../components/StatCard/StatCard';
import DashboardCard from '../../components/DashboardCard/DashboardCard';
import { fetchStats } from '../../services/api';
import './Dashboard.css';

export default function Dashboard() {
  const { user, predictions, logout } = useUser();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, avgRisk: 0, regretRate: '0%' });

  if (!user) { navigate('/'); return null; }

  useEffect(() => {
    fetchStats()
      .then(s => setStats(s))
      .catch(() => {
        // fallback: compute locally
        const total   = predictions.length;
        const avgRisk = total ? Math.round(predictions.reduce((s,p) => s + p.risk, 0) / total) : 0;
        const regrets = predictions.filter(p => p.outcome === 'Regret').length;
        setStats({ total, avgRisk, regretRate: total ? Math.round((regrets/total)*100)+'%' : '0%' });
      });
  }, [predictions]);

  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="dash-screen">
      <Navbar />
      <div className="dash-body">
        <div className="welcome-bar">
          <h2>{greet}, {user.fname}!</h2>
          <p>Here's your impulse buying overview</p>
        </div>

        <div className="stats-row">
          <StatCard label="Total Analyses" value={stats.total}      sub="all time" />
          <StatCard label="Avg. Risk Score" value={stats.avgRisk}   sub="out of 100" />
          <StatCard label="Regret Rate"     value={stats.regretRate} sub="of past purchases" />
        </div>

        <div className="menu-grid">
          <DashboardCard icon="🔮" title="Predict Purchase"
            description="Analyse your current buying mood and get an impulse risk score before you spend."
            to="/predict" iconBg="rgba(230,126,127,0.15)" />
          <DashboardCard icon="📋" title="Past Predictions"
            description="Review your historical purchase predictions stored in the database."
            to="/history" iconBg="rgba(237,176,177,0.2)" />
        </div>
      </div>
    </div>
  );
}
