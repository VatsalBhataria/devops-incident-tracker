import { useEffect } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { SEVERITY_OPTIONS, STATUS_OPTIONS } from '../constants/incidents';

export default function IncidentModal({
  editingId,
  formData,
  formError,
  saving,
  onChange,
  onSubmit,
  onClose,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, saving]);

  const handleBackdropClick = () => {
    if (!saving) onClose();
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="incident-modal-title"
      onClick={handleBackdropClick}
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="incident-modal-title">
            {editingId ? 'Edit Incident' : 'Log New Incident'}
          </h2>
          <button
            type="button"
            className="icon-close"
            aria-label="Close modal"
            onClick={onClose}
            disabled={saving}
          >
            <X size={18} />
          </button>
        </div>

        {formError && (
          <div className="alert-error" role="alert">
            <AlertTriangle size={15} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate>
          <div className="form-group">
            <div className="label-row">
              <label htmlFor="incident-title">Title *</label>
              <span className="char-count">{formData.title.length}/120</span>
            </div>
            <input
              id="incident-title"
              type="text"
              maxLength={120}
              placeholder="e.g., API Gateway 502 Spike"
              value={formData.title}
              onChange={(e) => onChange('title', e.target.value)}
              autoFocus
            />
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="incident-service">Affected Service *</label>
              <span className="char-count">{formData.service.length}/80</span>
            </div>
            <input
              id="incident-service"
              type="text"
              maxLength={80}
              placeholder="e.g., auth-service, checkout-api"
              value={formData.service}
              onChange={(e) => onChange('service', e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="incident-severity">Severity</label>
              <select
                id="incident-severity"
                value={formData.severity}
                onChange={(e) => onChange('severity', e.target.value)}
              >
                {SEVERITY_OPTIONS.map((sev) => (
                  <option key={sev} value={sev}>
                    {sev}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="incident-status">Status</label>
              <select
                id="incident-status"
                value={formData.status}
                onChange={(e) => onChange('status', e.target.value)}
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="incident-description">Description *</label>
              <span className="char-count">{formData.description.length}/2000</span>
            </div>
            <textarea
              id="incident-description"
              rows="3"
              maxLength={2000}
              placeholder="Describe the impact, symptoms, and timeline..."
              value={formData.description}
              onChange={(e) => onChange('description', e.target.value)}
            />
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="incident-root-cause">Root Cause / Post-Mortem Notes</label>
              <span className="char-count">{formData.rootCause.length}/2000</span>
            </div>
            <textarea
              id="incident-root-cause"
              rows="3"
              maxLength={2000}
              placeholder="Optional: what caused it, mitigation steps, and follow-up actions?"
              value={formData.rootCause}
              onChange={(e) => onChange('rootCause', e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={saving}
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
  );
}
