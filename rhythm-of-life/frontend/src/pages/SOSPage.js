import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import './SOSPage.css';

const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');

export default function SOSPage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [location, setLocation] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user.role !== 'patient') {
      api.get('/sos').then(r => setAlerts(r.data)).catch(console.error);
    }
    socket.on('sos_received', (data) => {
      if (user.role !== 'patient') setAlerts(prev => [data, ...prev]);
    });
    socket.on('sos_updated', (data) => {
      setAlerts(prev => prev.map(a => a._id === data._id ? data : a));
    });
    return () => { socket.off('sos_received'); socket.off('sos_updated'); };
  }, [user]);

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocation({ lat: 0, lng: 0, address: 'Location unavailable' })
    );
  };

  const triggerSOS = async () => {
    setSending(true);
    try {
      await api.post('/sos', { location, message: message || 'Emergency! Need immediate help!' });
      setSent(true);
    } catch (err) { console.error(err); }
    finally { setSending(false); }
  };

  const updateAlert = async (id, status) => {
    try {
      await api.patch(`/sos/${id}`, { status });
      const r = await api.get('/sos');
      setAlerts(r.data);
    } catch (err) { console.error(err); }
  };

  if (user.role === 'patient') {
    return (
      <div className="sos-page">
        <h1 className="page-title">Emergency SOS</h1>
        {sent ? (
          <div className="sos-sent card">
            <div className="sos-sent-icon">✅</div>
            <h2>SOS Alert Sent!</h2>
            <p>Your emergency alert has been sent to all available doctors and administrators. Help is on the way.</p>
            <button className="btn btn-outline" onClick={() => setSent(false)}>Send Another</button>
          </div>
        ) : (
          <div className="sos-trigger card">
            <div className="sos-icon">🆘</div>
            <h2>Emergency Alert</h2>
            <p>Press the button below to immediately alert all available medical staff.</p>
            <div className="form-group" style={{ width: '100%', maxWidth: 400 }}>
              <label>Message (optional)</label>
              <textarea rows={2} value={message} onChange={e => setMessage(e.target.value)} placeholder="Describe your emergency..." />
            </div>
            <button className="btn btn-outline loc-btn" onClick={getLocation}>
              {location ? '📍 Location Captured' : '📍 Share My Location'}
            </button>
            <button className="sos-btn" onClick={triggerSOS} disabled={sending}>
              {sending ? 'Sending...' : '🆘 SEND SOS'}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="sos-page">
      <h1 className="page-title">SOS Alerts</h1>
      {alerts.length === 0 ? (
        <div className="card empty-state">No active SOS alerts.</div>
      ) : (
        <div className="alerts-list">
          {alerts.map((a, i) => (
            <div key={a._id || i} className="card alert-item">
              <div className="alert-top">
                <div>
                  <div className="alert-patient">{a.patient?.name || a.patient}</div>
                  <div className="alert-time">{a.createdAt ? new Date(a.createdAt).toLocaleString() : new Date(a.time).toLocaleString()}</div>
                  {a.message && <div className="alert-msg">{a.message}</div>}
                  {a.location?.lat && <div className="alert-loc">📍 {a.location.lat.toFixed(4)}, {a.location.lng.toFixed(4)}</div>}
                </div>
                <span className={`badge badge-${a.status || 'active'}`}>{a.status || 'active'}</span>
              </div>
              {a._id && a.status === 'active' && (
                <div className="alert-actions">
                  <button className="btn btn-warning btn-sm" onClick={() => updateAlert(a._id, 'acknowledged')}>Acknowledge</button>
                  <button className="btn btn-success btn-sm" onClick={() => updateAlert(a._id, 'resolved')}>Resolve</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
