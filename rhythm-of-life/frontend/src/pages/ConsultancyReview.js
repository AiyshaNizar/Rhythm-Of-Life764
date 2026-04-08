import React, { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import './ConsultancyReview.css';

export default function ConsultancyReview() {
  const { appointmentId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    rating: 5, feedback: '', wasOnTime: true,
    prescriptionProvided: false, followUpScheduled: false
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/consultancy', {
        appointmentId,
        doctorId: state?.doctorId,
        ...form
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review');
    }
  };

  if (submitted) return (
    <div className="review-page">
      <div className="card review-success">
        <div style={{ fontSize: 64 }}>⭐</div>
        <h2>Thank you for your feedback!</h2>
        <p>Your review helps improve doctor credit scores and service quality.</p>
        <button className="btn btn-primary" onClick={() => navigate('/appointments')}>Back to Appointments</button>
      </div>
    </div>
  );

  return (
    <div className="review-page">
      <h1 className="page-title">Rate Your Consultation</h1>
      <div className="card review-form">
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Overall Rating</label>
            <div className="star-row">
              {[1, 2, 3, 4, 5].map(n => (
                <button type="button" key={n} className={`star-btn ${form.rating >= n ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, rating: n })}>★</button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Feedback</label>
            <textarea rows={4} value={form.feedback} onChange={e => setForm({ ...form, feedback: e.target.value })}
              placeholder="Share your experience with this doctor..." />
          </div>
          <div className="check-group">
            <label className="check-label">
              <input type="checkbox" checked={form.wasOnTime} onChange={e => setForm({ ...form, wasOnTime: e.target.checked })} />
              Doctor was on time
            </label>
            <label className="check-label">
              <input type="checkbox" checked={form.prescriptionProvided} onChange={e => setForm({ ...form, prescriptionProvided: e.target.checked })} />
              Prescription was provided
            </label>
            <label className="check-label">
              <input type="checkbox" checked={form.followUpScheduled} onChange={e => setForm({ ...form, followUpScheduled: e.target.checked })} />
              Follow-up was scheduled
            </label>
          </div>
          <button type="submit" className="btn btn-primary">Submit Review</button>
        </form>
      </div>
    </div>
  );
}
