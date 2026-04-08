import React, { useEffect, useState } from 'react';
import api from '../api';
import './AdminPanel.css';

const TABS = ['Add Doctor', 'Doctors', 'Users', 'Consultancy Scores'];

export default function AdminPanel() {
  const [tab, setTab] = useState(0);
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [consultancy, setConsultancy] = useState([]);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    specialization: '', qualification: '', experience: '',
    licenseNumber: '', hospital: '', bio: '', consultancyFee: ''
  });

  useEffect(() => {
    api.get('/doctors').then(r => setDoctors(r.data)).catch(console.error);
    api.get('/users').then(r => setUsers(r.data)).catch(console.error);
    api.get('/consultancy').then(r => setConsultancy(r.data)).catch(console.error);
  }, []);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/doctors', form);
      setMsg('Doctor added successfully!');
      setForm({ name:'',email:'',password:'',phone:'',specialization:'',qualification:'',experience:'',licenseNumber:'',hospital:'',bio:'',consultancyFee:'' });
      const r = await api.get('/doctors');
      setDoctors(r.data);
    } catch (err) { setMsg(err.response?.data?.message || 'Failed to add doctor'); }
  };

  const toggleUser = async (id) => {
    await api.patch(`/users/${id}/toggle`);
    const r = await api.get('/users');
    setUsers(r.data);
  };

  return (
    <div className="admin-page">
      <h1 className="page-title">Admin Panel</h1>
      <div className="admin-tabs">
        {TABS.map((t, i) => (
          <button key={t} className={`tab-btn ${tab === i ? 'active' : ''}`} onClick={() => setTab(i)}>{t}</button>
        ))}
      </div>

      {msg && <div className="msg-box">{msg}</div>}

      {tab === 0 && (
        <div className="card">
          <h3>Add New Doctor</h3>
          <form onSubmit={handleAddDoctor} className="doctor-form">
            <div className="form-row">
              <div className="form-group"><label>Full Name</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
              <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Password</label><input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required /></div>
              <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Specialization</label><input value={form.specialization} onChange={e=>setForm({...form,specialization:e.target.value})} required /></div>
              <div className="form-group"><label>Qualification</label><input value={form.qualification} onChange={e=>setForm({...form,qualification:e.target.value})} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Experience (years)</label><input type="number" value={form.experience} onChange={e=>setForm({...form,experience:e.target.value})} /></div>
              <div className="form-group"><label>License Number</label><input value={form.licenseNumber} onChange={e=>setForm({...form,licenseNumber:e.target.value})} required /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Hospital</label><input value={form.hospital} onChange={e=>setForm({...form,hospital:e.target.value})} /></div>
              <div className="form-group"><label>Consultation Fee (₹)</label><input type="number" value={form.consultancyFee} onChange={e=>setForm({...form,consultancyFee:e.target.value})} /></div>
            </div>
            <div className="form-group"><label>Bio</label><textarea rows={3} value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} /></div>
            <button type="submit" className="btn btn-primary">Add Doctor</button>
          </form>
        </div>
      )}

      {tab === 1 && (
        <div className="admin-table-wrap card">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Specialization</th><th>Hospital</th><th>Credit Score</th><th>Consultations</th><th>Status</th></tr></thead>
            <tbody>
              {doctors.map(d => (
                <tr key={d._id}>
                  <td>Dr. {d.user?.name}</td>
                  <td>{d.specialization}</td>
                  <td>{d.hospital || '—'}</td>
                  <td><span className="credit-badge">{d.creditScore}</span></td>
                  <td>{d.totalConsultations}</td>
                  <td><span className={`badge ${d.isAvailable ? 'badge-confirmed' : 'badge-cancelled'}`}>{d.isAvailable ? 'Active' : 'Inactive'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 2 && (
        <div className="admin-table-wrap card">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className="badge badge-confirmed">{u.role}</span></td>
                  <td><span className={`badge ${u.isActive ? 'badge-confirmed' : 'badge-cancelled'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`} onClick={() => toggleUser(u._id)}>
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 3 && (
        <div className="admin-table-wrap card">
          <table className="admin-table">
            <thead><tr><th>Doctor</th><th>Patient</th><th>Rating</th><th>Credit Awarded</th><th>On Time</th><th>Date</th></tr></thead>
            <tbody>
              {consultancy.map(c => (
                <tr key={c._id}>
                  <td>{c.doctor?.user?.name || '—'}</td>
                  <td>{c.patient?.name}</td>
                  <td>{'★'.repeat(c.rating)}{'☆'.repeat(5 - c.rating)}</td>
                  <td><span className="credit-badge">+{c.creditAwarded}</span></td>
                  <td>{c.wasOnTime ? '✅' : '❌'}</td>
                  <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {consultancy.length === 0 && <tr><td colSpan={6} style={{textAlign:'center',color:'var(--text-muted)',padding:'30px'}}>No consultancy records yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
