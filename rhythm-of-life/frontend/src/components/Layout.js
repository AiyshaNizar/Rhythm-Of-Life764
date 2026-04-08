import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import './Layout.css';

const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sosAlert, setSosAlert] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    socket.on('sos_received', (data) => {
      if (user?.role !== 'patient') setSosAlert(data);
    });
    return () => socket.off('sos_received');
  }, [user]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { to: '/dashboard', label: '🏠 Dashboard', roles: ['admin', 'doctor', 'patient'] },
    { to: '/doctors', label: '👨‍⚕️ Doctors', roles: ['patient', 'admin'] },
    { to: '/appointments', label: '📅 Appointments', roles: ['admin', 'doctor', 'patient'] },
    { to: '/reports', label: '📋 Reports', roles: ['admin', 'doctor', 'patient'] },
    { to: '/chat', label: '🤖 AI Assistant', roles: ['patient', 'doctor'] },
    { to: '/sos', label: '🆘 Emergency SOS', roles: ['patient'] },
    { to: '/admin', label: '⚙️ Admin Panel', roles: ['admin'] },
  ];

  return (
    <div className="layout">
      {sosAlert && (
        <div className="sos-banner">
          🚨 SOS Alert from <strong>{sosAlert.patient?.name}</strong> — {sosAlert.message || 'Emergency!'}
          <button onClick={() => setSosAlert(null)}>✕</button>
        </div>
      )}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <span className="logo">❤️ Rhythm of Life</span>
          <button className="toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
        </div>
        <nav className="sidebar-nav">
          {navItems.filter(i => i.roles.includes(user?.role)).map(item => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
