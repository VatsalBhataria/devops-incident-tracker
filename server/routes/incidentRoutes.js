const express = require('express');
const router = express.Router();
const {
  getIncidentStats,
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
} = require('../controllers/incidentController');

// Keep static routes above dynamic :id route
router.get('/stats', getIncidentStats);

router.route('/').get(getIncidents).post(createIncident);
router.route('/:id').get(getIncidentById).put(updateIncident).delete(deleteIncident);

module.exports = router;
