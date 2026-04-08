import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import './Doctors.css';

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/doctors').then(r => setDoctors(r.data)).catch(console.error);
  }, []);

  const filtered = doctors.filter(d =>
    d.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="page-title">Find a Doctor</h1>
      <input className="search-input" placeholder="Search by name or specialization..."
        value={search} onChange={e => setSearch(e.target.value)} />
      <div className="doctors-grid">
        {filtered.map(doc => (
          <div key={doc._id} className="doctor-card card">
            <div className="doc-avatar">{doc.user?.name?.[0]?.toUpperCase()}</div>
            <div className="doc-name">Dr. {doc.user?.name}</div>
            <div className="doc-spec">{doc.specialization}</div>
            <div className="doc-info">
              <span>🏥 {doc.hospital || 'Private Practice'}</span>
              <span>⭐ {doc.rating?.toFixed(1) || 'New'}</span>
              <span>💳 Credit: {doc.creditScore}</span>
            </div>
            <div className="doc-exp">{doc.experience} yrs experience • {doc.qualification}</div>
            <div className="doc-fee">Consultation Fee: ₹{doc.consultancyFee}</div>
            <button className="btn btn-primary doc-btn"
              onClick={() => navigate('/appointments', { state: { doctorId: doc._id, doctorName: doc.user?.name } })}>
              Book Appointment
            </button>
          </div>
        ))}
        {filtered.length === 0 && <div className="empty-state card">No doctors found.</div>}
      </div>
    </div>
  );
}
