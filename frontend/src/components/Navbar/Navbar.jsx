import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import './Navbar.css';

export default function Navbar({ showBack, backTo, title }) {
  const navigate = useNavigate();
  const { user, setUser } = useUser();

  const initials = user
    ? (user.fname[0] + user.lname[0]).toUpperCase()
    : 'IQ';

  if (showBack) {
    return (
      <nav className="sub-topbar">
        <button className="back-btn" onClick={() => navigate(backTo || -1)}>←</button>
        <h2>{title}</h2>
      </nav>
    );
  }

  return (
    <nav className="topbar">
      <span className="topbar-brand">Impulse IQ</span>
      <div className="user-chip">
        <div className="avatar">{initials}</div>
        <div className="user-info">
          <p>{user ? `${user.fname} ${user.lname}` : ''}</p>
          <span>{user?.occupation}</span>
        </div>
        <button className="btn-ghost" onClick={() => { setUser(null); navigate('/'); }}>
          Sign out
        </button>
      </div>
    </nav>
  );
}
