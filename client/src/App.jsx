import { useCallback, useEffect, useState } from 'react';
import { Plus, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import {
  fetchIncidents,
  fetchIncidentStats,
  createIncident,
  updateIncident,
  deleteIncident,
} from './services/api';
import { EMPTY_INCIDENT_FORM, INITIAL_STATS } from './constants/incidents';
import StatsGrid from './components/StatsGrid';
import FilterBar from './components/FilterBar';
import IncidentCard from './components/IncidentCard';
import IncidentModal from './components/IncidentModal';

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');

  // Modal & Form
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_INCIDENT_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadStats = useCallback(async (signal) => {
    try {
      const res = await fetchIncidentStats({ signal });
      setStats(res.data);
    } catch (err) {
      if (err.code === 'ERR_CANCELED') return;
      // Stats error is non-fatal; list loader handles main API error state
    }
  }, []);

  const loadIncidents = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError('');
      const res = await fetchIncidents(
        {
          search: search.trim() || undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined,
          severity: severityFilter !== 'All' ? severityFilter : undefined,
        },
        { signal }
      );
      setIncidents(res.data);
    } catch (err) {
      if (err.code === 'ERR_CANCELED') return;
      setError(
        err.response?.data?.message ||
          'Failed to load incidents. Ensure the backend server is running and MongoDB is connected.'
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [search, statusFilter, severityFilter]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadIncidents(controller.signal);
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadIncidents]);

  useEffect(() => {
    const controller = new AbortController();
    fetchIncidentStats({ signal: controller.signal })
      .then((res) => setStats(res.data))
      .catch((err) => {
        if (err.code === 'ERR_CANCELED') return;
      });
    return () => controller.abort();
  }, []);

  const refreshAll = async () => {
    await Promise.all([loadIncidents(), loadStats()]);
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setSeverityFilter('All');
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(EMPTY_INCIDENT_FORM);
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

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedPayload = {
      title: formData.title.trim(),
      service: formData.service.trim(),
      severity: formData.severity,
      status: formData.status,
      description: formData.description.trim(),
      rootCause: formData.rootCause.trim(),
    };

    if (!trimmedPayload.title || !trimmedPayload.service || !trimmedPayload.description) {
      setFormError('Title, Affected Service, and Description are required.');
      return;
    }

    try {
      setSaving(true);
      setFormError('');
      if (editingId) {
        await updateIncident(editingId, trimmedPayload);
        showToast('Incident updated successfully.');
      } else {
        await createIncident(trimmedPayload);
        showToast('Incident logged successfully.');
      }
      setShowModal(false);
      await refreshAll();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save incident.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteIncident(id);
      showToast('Incident deleted.');
      await refreshAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete incident.');
    }
  };

  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== 'All' || severityFilter !== 'All';

  return (
    <div className="container">
      {/* Header */}
      <header className="header">
        <div>
          <h1>DevOps Incident & Post-Mortem Tracker</h1>
          <p>Track production incidents, root causes, and resolution progress.</p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={refreshAll}
            title="Refresh incidents"
            aria-label="Refresh incidents"
          >
            <RefreshCw size={15} /> Refresh
          </button>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={16} /> Log Incident
          </button>
        </div>
      </header>

      {/* Global Summary Cards */}
      <StatsGrid stats={stats} />

      {/* Search & Filters */}
      <FilterBar
        search={search}
        statusFilter={statusFilter}
        severityFilter={severityFilter}
        onSearchChange={setSearch}
        onStatusChange={setStatusFilter}
        onSeverityChange={setSeverityFilter}
        onReset={resetFilters}
      />

      {toast && (
        <div className="toast-success" role="status">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="alert-error" role="alert">
          <AlertTriangle size={15} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && (
        <div className="results-meta">
          Showing <strong>{incidents.length}</strong> of <strong>{stats.total}</strong> incident
          {stats.total === 1 ? '' : 's'}
          {hasActiveFilters ? ' (filtered)' : ''}
        </div>
      )}

      {/* Incident List */}
      {loading ? (
        <div className="empty-state">Loading incidents...</div>
      ) : incidents.length === 0 ? (
        <div className="empty-state">
          {hasActiveFilters ? (
            <>
              No incidents match your current filters.{' '}
              <button type="button" className="link-button" onClick={resetFilters}>
                Clear filters
              </button>
            </>
          ) : (
            <>
              No incidents logged yet. Click <strong>Log Incident</strong> to create one.
            </>
          )}
        </div>
      ) : (
        <section className="incident-list" aria-label="Incidents list">
          {incidents.map((inc) => (
            <IncidentCard
              key={inc._id}
              incident={inc}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ))}
        </section>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <IncidentModal
          editingId={editingId}
          formData={formData}
          formError={formError}
          saving={saving}
          onChange={handleFormChange}
          onSubmit={handleSubmit}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
