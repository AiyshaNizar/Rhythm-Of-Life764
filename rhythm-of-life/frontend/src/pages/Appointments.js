import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import './Appointments.css';

export default function Appointments() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showForm, setShowForm] = useState(!!location.state?.doctorId);
  const [form, setForm] = useState({
    doctorId: location.state?.doctorId || '',
    date: '', timeSlot: '', reason: ''
  });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/appointments').then(r => setAppointments(r.data)).catch(console.error);
    if (user.role === 'patient') api.get('/doctors').then(r => setDoctors(r.data)).catch(console.error);
  }, [user]);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      await api.post('/appointments', form);
      setMsg('Appointment booked successfully!');
      setShowForm(false);
      const r = await api.get('/appointments');
      setAppointments(r.data);
    } catch (err) { setMsg(err.response?.data?.message || 'Failed to book'); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      const r = await api.get('/appointments');
      setAppointments(r.data);
    } catch (err) { console.error(err); }
  };

  return (
    <div>
      <div className="appt-header">
        <h1 className="page-title">Appointments</h1>
        {user.role === 'patient' && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Book Appointment'}
          </button>
        )}
      </div>

      {msg && <div className="msg-box">{msg}</div>}

      {showForm && user.role === 'patient' && (
        <div className="card book-form">
          <h3>Book an Appointment</h3>
          <form onSubmit={handleBook}>
            <div className="form-group">
              <label>Select Doctor</label>
              <select value={form.doctorId} onChange={e => setForm({ ...form, doctorId: e.target.value })} required>
                <option value="">-- Choose Doctor --</option>
                {doctors.map(d => (
                  <option key={d._id} value={d._id}>Dr. {d.user?.name} — {d.specialization}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Time Slot</label>
                <input type="time" value={form.timeSlot} onChange={e => setForm({ ...form, timeSlot: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label>Reason for Visit</label>
              <textarea rows={3} value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="Describe your symptoms or reason..." />
            </div>
            <button type="submit" className="btn btn-primary">Confirm Booking</button>
          </form>
        </div>
      )}

      <div className="appt-table-wrap card">
        <table className="appt-table">
          <thead>
            <tr>
              <th>{user.role === 'patient' ? 'Doctor' : 'Patient'}</th>
              <th>Date & Time</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map(a => (
              <tr key={a._id}>
                <td>{user.role === 'patient' ? `Dr. ${a.doctor?.user?.name}` : a.patient?.name}</td>
                <td>{new Date(a.date).toLocaleDateString()} {a.timeSlot}</td>
                <td>{a.reason || '—'}</td>
                <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                <td className="action-btns">
                  {(user.role === 'doctor' || user.role === 'admin') && a.status === 'pending' && (
                    <button className="btn btn-success btn-sm" onClick={() => updateStatus(a._id, 'confirmed')}>Confirm</button>
                  )}
                  {(user.role === 'doctor' || user.role === 'admin') && a.status === 'confirmed' && (
                    <button className="btn btn-primary btn-sm" onClick={() => updateStatus(a._id, 'completed')}>Complete</button>
                  )}
                  {user.role === 'patient' && a.status === 'completed' && (
                    <button className="btn btn-outline btn-sm" onClick={() => navigate(`/review/${a._id}`, { state: { doctorId: a.doctor?._id } })}>
                      Review
                    </button>
                  )}
                  {a.status !== 'cancelled' && a.status !== 'completed' && (
                    <button className="btn btn-danger btn-sm" onClick={() => api.patch(`/appointments/${a._id}/cancel`).then(() => api.get('/appointments').then(r => setAppointments(r.data)))}>
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {appointments.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '30px' }}>No appointments found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
