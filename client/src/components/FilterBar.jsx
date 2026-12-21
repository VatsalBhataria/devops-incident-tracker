import { Search, X } from 'lucide-react';
import { SEVERITY_OPTIONS, STATUS_OPTIONS } from '../constants/incidents';

export default function FilterBar({
  search,
  statusFilter,
  severityFilter,
  onSearchChange,
  onStatusChange,
  onSeverityChange,
  onReset,
}) {
  const hasActiveFilters =
    Boolean(search.trim()) || statusFilter !== 'All' || severityFilter !== 'All';

  return (
    <section className="filters" aria-label="Filter incidents">
      <div className="search-wrapper">
        <Search size={16} className="search-icon" aria-hidden="true" />
        <input
          type="search"
          aria-label="Search incidents"
          placeholder="Search by title, service, or description..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <select
        aria-label="Filter by status"
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
      >
        <option value="All">All Statuses</option>
        {STATUS_OPTIONS.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by severity"
        value={severityFilter}
        onChange={(e) => onSeverityChange(e.target.value)}
      >
        <option value="All">All Severities</option>
        {SEVERITY_OPTIONS.map((severity) => (
          <option key={severity} value={severity}>
            {severity}
          </option>
        ))}
      </select>

      {hasActiveFilters && (
        <button type="button" className="btn btn-secondary btn-icon" onClick={onReset}>
          <X size={15} /> Clear
        </button>
      )}
    </section>
  );
}
