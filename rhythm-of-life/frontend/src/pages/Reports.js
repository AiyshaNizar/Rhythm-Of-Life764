import React, { useEffect, useState } from 'react';
import api from '../api';
import './Reports.css';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [compare, setCompare] = useState({ r1: '', r2: '', result: null });
  const [form, setForm] = useState({ title: '', type: 'general', content: '', metrics: {} });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/reports/mine').then(r => setReports(r.data)).catch(console.error);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reports', form);
      setMsg('Report saved!');
      setShowForm(false);
      const r = await api.get('/reports/mine');
      setReports(r.data);
    } catch (err) { setMsg('Failed to save report'); }
  };

  const handleCompare = async () => {
    if (!compare.r1 || !compare.r2) return;
    try {
      const { data } = await api.post('/reports/compare', { reportId1: compare.r1, reportId2: compare.r2 });
      setCompare(prev => ({ ...prev, result: data }));
    } catch (err) { console.error(err); }
  };

  const setMetric = (key, val) => setForm(f => ({ ...f, metrics: { ...f.metrics, [key]: val } }));

  return (
    <div>
      <div className="reports-header">
        <h1 className="page-title">Health Reports</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Report'}
        </button>
      </div>

      {msg && <div className="msg-box">{msg}</div>}

      {showForm && (
        <div className="card report-form">
          <h3>New Health Report</h3>
          <form onSubmit={handleCreate}>
            <div className="form-row">
              <div className="form-group">
                <label>Title</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Monthly Checkup" />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="general">General</option>
                  <option value="lab">Lab Test</option>
                  <option value="prescription">Prescription</option>
                  <option value="diagnosis">Diagnosis</option>
                </select>
              </div>
            </div>
            <div className="metrics-grid">
              {['bloodPressure', 'heartRate', 'bloodSugar', 'weight', 'temperature'].map(key => (
                <div className="form-group" key={key}>
                  <label>{key.replace(/([A-Z])/g, ' $1')}</label>
                  <input placeholder={key === 'bloodPressure' ? '120/80' : key === 'temperature' ? '98.6°F' : ''}
                    onChange={e => setMetric(key, e.target.value)} />
                </div>
              ))}
            </div>
            <div className="form-group">
              <label>Notes / Content</label>
              <textarea rows={4} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary">Save Report</button>
          </form>
        </div>
      )}

      {reports.length >= 2 && (
        <div className="card compare-section">
          <h3>Compare Reports</h3>
          <div className="compare-row">
            <select value={compare.r1} onChange={e => setCompare({ ...compare, r1: e.target.value })}>
              <option value="">Select Report 1</option>
              {reports.map(r => <option key={r._id} value={r._id}>{r.title} — {new Date(r.createdAt).toLocaleDateString()}</option>)}
            </select>
            <select value={compare.r2} onChange={e => setCompare({ ...compare, r2: e.target.value })}>
              <option value="">Select Report 2</option>
              {reports.map(r => <option key={r._id} value={r._id}>{r.title} — {new Date(r.createdAt).toLocaleDateString()}</option>)}
            </select>
            <button className="btn btn-primary" onClick={handleCompare}>Compare</button>
          </div>
          {compare.result && (
            <div className="compare-result">
              <table className="compare-table">
                <thead><tr><th>Metric</th><th>{compare.result.report1.title}</th><th>{compare.result.report2.title}</th></tr></thead>
                <tbody>
                  {Object.entries(compare.result.diff).map(([key, val]) => (
                    <tr key={key}>
                      <td>{key.replace(/([A-Z])/g, ' $1')}</td>
                      <td>{val.before || '—'}</td>
                      <td>{val.after || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="reports-list">
        {reports.map(r => (
          <div key={r._id} className="card report-item">
            <div className="report-top">
              <div>
                <div className="report-title">{r.title}</div>
                <div className="report-date">{new Date(r.createdAt).toLocaleDateString()}</div>
              </div>
              <span className="badge badge-confirmed">{r.type}</span>
            </div>
            <p className="report-content">{r.content}</p>
            {r.metrics && Object.values(r.metrics).some(Boolean) && (
              <div className="metrics-row">
                {Object.entries(r.metrics).filter(([, v]) => v).map(([k, v]) => (
                  <span key={k} className="metric-chip">{k.replace(/([A-Z])/g, ' $1')}: {v}</span>
                ))}
              </div>
            )}
          </div>
        ))}
        {reports.length === 0 && <div className="card empty-state">No reports yet. Add your first health report.</div>}
      </div>
    </div>
  );
}
