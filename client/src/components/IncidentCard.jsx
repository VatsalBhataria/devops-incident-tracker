import { useState } from 'react';
import { Pencil, Trash2, Server, Clock, CheckCircle2 } from 'lucide-react';

export default function IncidentCard({ incident, onEdit, onDelete }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const severityKey = incident.severity.toLowerCase();
  const statusKey = incident.status.toLowerCase();

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(incident._id);
    } finally {
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <article className="incident-card">
      <div className="incident-card-top">
        <div className="incident-badges">
          <span className={`badge severity-${severityKey}`}>{incident.severity}</span>
          <span className={`badge status-${statusKey}`}>{incident.status}</span>
        </div>
        <span className="incident-date">
          <Clock size={12} aria-hidden="true" />
          {new Date(incident.createdAt).toLocaleString()}
        </span>
      </div>

      <h3 className="incident-title">{incident.title}</h3>

      <div className="incident-meta">
        <span className="service-pill">
          <Server size={12} aria-hidden="true" />
          {incident.service}
        </span>
        {incident.resolvedAt && (
          <span className="resolved-meta">
            <CheckCircle2 size={12} aria-hidden="true" />
            Resolved {new Date(incident.resolvedAt).toLocaleDateString()}
          </span>
        )}
      </div>

      <p className="incident-desc">{incident.description}</p>

      {incident.rootCause && (
        <div className="root-cause">
          <span className="root-cause-label">Root Cause / Post-Mortem</span>
          <p>{incident.rootCause}</p>
        </div>
      )}

      <div className="actions">
        {confirmingDelete ? (
          <div className="confirm-delete">
            <span>Delete incident?</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmingDelete(false)}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleConfirmDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Confirm'}
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={() => onEdit(incident)}
            >
              <Pencil size={14} /> Edit
            </button>
            <button
              type="button"
              className="btn btn-danger btn-icon"
              onClick={() => setConfirmingDelete(true)}
            >
              <Trash2 size={14} /> Delete
            </button>
          </>
        )}
      </div>
    </article>
  );
}
