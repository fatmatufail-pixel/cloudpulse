import { useEffect, useState } from 'react';
import './App.css';

const API_BASE = 'http://localhost:5000/api/incidents';
const SERVICES = ['API Gateway', 'Auth Service', 'Database Cluster', 'Worker Queue', 'CDN'];
const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Investigating', 'Identified', 'Resolved'];

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({
    title: '',
    service: SERVICES[0],
    severity: 'Medium',
    description: ''
  });

  async function fetchIncidents() {
    try {
      setLoading(true);
      setError('');
      const url = statusFilter ? `${API_BASE}?status=${statusFilter}` : API_BASE;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to load incidents');
      const data = await res.json();
      setIncidents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchIncidents();
  }, [statusFilter]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Please enter an incident title.');
      return;
    }
    try {
      setError('');
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not create incident');
      setForm({ title: '', service: SERVICES[0], severity: 'Medium', description: '' });
      setIncidents((prev) => [data, ...prev]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatusChange(id, newStatus) {
    try {
      setError('');
      const res = await fetch(`${API_BASE}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update status');
      setIncidents((prev) => prev.map((item) => (item._id === id ? data : item)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      setError('');
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete incident');
      setIncidents((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>CloudPulse</h1>
          <p className="subtitle">Incident & Service Status Tracker</p>
        </div>
        <div className="stats">
          <span>Total: {incidents.length}</span>
          <span>Open: {incidents.filter((i) => i.status !== 'Resolved').length}</span>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <section className="card">
        <h2>Report Incident</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <input
            type="text"
            placeholder="Incident title (e.g., High latency in login API)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>
            {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
            {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <textarea
            placeholder="Short description / root cause notes (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
          />
          <button type="submit" className="btn-primary">Log Incident</button>
        </form>
      </section>

      <section className="toolbar">
        <h2>Incidents</h2>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </section>

      {loading ? (
        <p className="muted">Loading incidents...</p>
      ) : incidents.length === 0 ? (
        <p className="muted">No incidents found.</p>
      ) : (
        <div className="list">
          {incidents.map((item) => (
            <article key={item._id} className="incident-card">
              <div className="incident-top">
                <div>
                  <h3>{item.title}</h3>
                  <span className="tag">{item.service}</span>
                  <span className={`tag sev-${item.severity.toLowerCase()}`}>{item.severity}</span>
                </div>
                <div className="actions">
                  <select value={item.status} onChange={(e) => handleStatusChange(item._id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button onClick={() => handleDelete(item._id)} className="btn-delete">Delete</button>
                </div>
              </div>
              {item.description && <p className="desc">{item.description}</p>}
              <small className="muted">Logged: {new Date(item.createdAt).toLocaleString()}</small>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
