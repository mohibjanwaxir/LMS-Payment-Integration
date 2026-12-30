import React from 'react';

export default function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <strong>LMS Academy</strong>
      <div>
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span>Hi, {user.name}</span>
            <button className="btn btn-outline" onClick={onLogout}>Logout</button>
          </div>
        ) : (
          <span>Sign in to access courses</span>
        )}
      </div>
    </nav>
  );
}
