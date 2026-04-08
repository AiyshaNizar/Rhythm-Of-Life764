import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ appointments: [], reports: [], doctors: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [apptRes, reportRes] = await Promise.all([
          api.get('/appointments'),
          api.get('/reports/mine').catch(() => ({ data: [] }))
        ]);
        setStats({ appointments: apptRes.data, reports: reportRes.data });
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const chartData = stats.reports.slice(0, 7).reverse().map((r, i) => ({
    name: `Report ${i + 1}`,
    heartRate: parseInt(r.metrics?.heartRate) || 0,
    bloodSugar: parseInt(r.metrics?.bloodSugar) || 0,
  }));

  const pending = stats.appointments.filter(a => a.status === 'pending').length;
  const confirmed = stats.appointments.filter(a => a.status === 'confirmed').length;
  const completed = stats.appointments.filter(a => a.status === 'completed').length;

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard">
      <h1 className="page-title">Welcome back, {user?.name} 👋</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe' }}>📅</div>
          <div>
            <div className="stat-value">{stats.appointments.length}</div>
            <div className="stat-label">Total Appointments</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>⏳</div>
          <div>
            <div className="stat-value">{pending}</div>
            <div className="stat-label">Pending</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>✅</div>
          <div>
            <div className="stat-value">{confirmed}</div>
            <div className="stat-label">Confirmed</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#ede9fe' }}>📋</div>
          <div>
            <div className="stat-value">{stats.reports.length}</div>
            <div className="stat-label">Reports</div>
          </div>
        </div>
      </div>

      {chartData.length > 0 && (
        <div className="card chart-card">
          <h3 className="chart-title">Health Metrics Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="heartRate" stroke="#2563eb" strokeWidth={2} name="Heart Rate" />
              <Line type="monotone" dataKey="bloodSugar" stroke="#10b981" strokeWidth={2} name="Blood Sugar" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="recent-section">
        <h3 className="section-title">Recent Appointments</h3>
        {stats.appointments.slice(0, 5).length === 0 ? (
          <div className="card empty-state">No appointments yet.</div>
        ) : (
          <div className="appt-list">
            {stats.appointments.slice(0, 5).map(a => (
              <div key={a._id} className="card appt-item">
                <div>
                  <div className="appt-doctor">
                    {user.role === 'patient'
                      ? `Dr. ${a.doctor?.user?.name || 'Unknown'}`
                      : a.patient?.name || 'Patient'}
                  </div>
                  <div className="appt-date">{new Date(a.date).toLocaleDateString()} — {a.timeSlot}</div>
                  <div className="appt-reason">{a.reason}</div>
                </div>
                <span className={`badge badge-${a.status}`}>{a.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
