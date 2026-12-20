import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import {
  fetchIncidents,
  createIncident,
  updateIncident,
  deleteIncident,
} from './services/api';

const EMPTY_FORM = {
  title: '',
  service: '',
  severity: 'Medium',
  status: 'Open',
  description: '',
  rootCause: '',
};

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');

  // Modal & Form
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadIncidents = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetchIncidents({
        search: search || undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
        severity: severityFilter !== 'All' ? severityFilter : undefined,
      });
      setIncidents(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load incidents. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadIncidents, 200);
    return () => clearTimeout(timer);
  }, [search, statusFilter, severityFilter]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (inc) => {
    setEditingId(inc._id);
    setFormData({
      title: inc.title,
      service: inc.service,
      severity: inc.severity,
      status: inc.status,
      description: inc.description,
      rootCause: inc.rootCause || '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.service.trim() || !formData.description.trim()) {
      setFormError('Title, Service, and Description are required.');
      return;
    }

    try {
      setSaving(true);
      setFormError('');
      if (editingId) {
        await updateIncident(editingId, formData);
      } else {
        await createIncident(formData);
      }
      setShowModal(false);
      loadIncidents();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save incident.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this incident?')) return;
    try {
      await deleteIncident(id);
      loadIncidents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete incident.');
    }
  };

  // Summary counts
  const totalCount = incidents.length;
  const openCount = incidents.filter((i) => i.status === 'Open').length;
  const investigatingCount = incidents.filter((i) => i.status === 'Investigating').length;
  const resolvedCount = incidents.filter((i) => i.status === 'Resolved').length;

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <div>
          <h1>DevOps Incident & Post-Mortem Tracker</h1>
          <p>Track production incidents, root causes, and resolution progress.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} /> Log Incident
        </button>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Incidents</span>
          <h2>{totalCount}</h2>
        </div>
        <div className="stat-card">
          <span>Open</span>
          <h2 style={{ color: '#dc2626' }}>{openCount}</h2>
        </div>
        <div className="stat-card">
          <span>Investigating</span>
          <h2 style={{ color: '#d97706' }}>{investigatingCount}</h2>
        </div>
        <div className="stat-card">
          <span>Resolved</span>
          <h2 style={{ color: '#16a34a' }}>{resolvedCount}</h2>
        </div>
      </div>

      {/* Filters */}
      <div className="filters">
        <input
          type="text"
          placeholder="Search by title or service..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Resolved">Resolved</option>
        </select>
        <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
          <option value="All">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      {error && (
        <div className="alert-error">
          <AlertTriangle size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          {error}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="empty-state">Loading incidents...</div>
      ) : incidents.length === 0 ? (
        <div className="empty-state">
          No incidents found. Click <strong>Log Incident</strong> to create one.
        </div>
      ) : (
        <div className="incident-list">
          {incidents.map((inc) => (
            <div className="incident-card" key={inc._id}>
              <div className="incident-info">
                <div className="incident-title">
                  <h3>{inc.title}</h3>
                  <span className={`badge sev-${inc.severity}`}>{inc.severity}</span>
                  <span className={`badge status-${inc.status}`}>{inc.status}</span>
                </div>
                <div className="incident-meta">
                  Service: <strong>{inc.service}</strong> &bull;{' '}
                  {new Date(inc.createdAt).toLocaleString()}
                </div>
                <p className="incident-desc">{inc.description}</p>
                {inc.rootCause && (
                  <div className="root-cause">
                    <strong>Root Cause / Post-Mortem:</strong> {inc.rootCause}
                  </div>
                )}
              </div>
              <div className="actions">
                <button className="btn btn-secondary btn-icon" onClick={() => openEditModal(inc)}>
                  <Pencil size={14} /> Edit
                </button>
                <button className="btn btn-danger btn-icon" onClick={() => handleDelete(inc._id)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Edit Incident' : 'Log New Incident'}</h2>
            {formError && <div className="alert-error">{formError}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  placeholder="e.g., API Gateway 502 Spike"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Affected Service *</label>
                <input
                  type="text"
                  placeholder="e.g., auth-service, checkout-api"
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Severity</label>
                  <select
                    value={formData.severity}
                    onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="Open">Open</option>
                    <option value="Investigating">Investigating</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea
                  rows="3"
                  placeholder="Describe the impact and symptoms..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Root Cause / Post-Mortem Notes</label>
                <textarea
                  rows="2"
                  placeholder="Optional: what caused it and how it was fixed?"
                  value={formData.rootCause}
                  onChange={(e) => setFormData({ ...formData, rootCause: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Incident'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}