export const SEVERITY_OPTIONS = ['Low', 'Medium', 'High', 'Critical'];
export const STATUS_OPTIONS = ['Open', 'Investigating', 'Resolved'];

export const EMPTY_INCIDENT_FORM = {
  title: '',
  service: '',
  severity: 'Medium',
  status: 'Open',
  description: '',
  rootCause: '',
};

export const INITIAL_STATS = {
  total: 0,
  Open: 0,
  Investigating: 0,
  Resolved: 0,
};
