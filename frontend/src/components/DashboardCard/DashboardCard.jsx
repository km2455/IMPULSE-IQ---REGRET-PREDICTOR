import React from 'react';
import { useNavigate } from 'react-router-dom';
import './DashboardCard.css';

export default function DashboardCard({ icon, title, description, to, iconBg }) {
  const navigate = useNavigate();
  return (
    <div className="dash-menu-card" onClick={() => navigate(to)}>
      <div className="dash-icon" style={{ background: iconBg }}>{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="card-arrow">Start →</div>
    </div>
  );
}
