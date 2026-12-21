import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

export const fetchIncidents = (params = {}, config = {}) =>
  API.get('/incidents', { params, ...config });

export const fetchIncidentStats = (config = {}) =>
  API.get('/incidents/stats', config);

export const fetchIncidentById = (id) => API.get(`/incidents/${id}`);
export const createIncident = (data) => API.post('/incidents', data);
export const updateIncident = (id, data) => API.put(`/incidents/${id}`, data);
export const deleteIncident = (id) => API.delete(`/incidents/${id}`);

export default API;
