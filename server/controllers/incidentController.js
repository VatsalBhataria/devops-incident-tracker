const Incident = require('../models/Incident');

// GET /api/incidents (with optional ?status=, ?severity=, ?search=)
const getIncidents = async (req, res, next) => {
  try {
    const { status, severity, search } = req.query;
    const filter = {};

    if (status && status !== 'All') filter.status = status;
    if (severity && severity !== 'All') filter.severity = severity;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { service: { $regex: search, $options: 'i' } },
      ];
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.status(200).json(incidents);
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents/:id
const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      res.status(404);
      throw new Error('Incident not found');
    }
    res.status(200).json(incident);
  } catch (error) {
    next(error);
  }
};

// POST /api/incidents
const createIncident = async (req, res, next) => {
  try {
    const { title, service, severity, status, description, rootCause } = req.body;
    const incident = await Incident.create({
      title,
      service,
      severity,
      status,
      description,
      rootCause,
    });
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
};

// PUT /api/incidents/:id
const updateIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!incident) {
      res.status(404);
      throw new Error('Incident not found');
    }
    res.status(200).json(incident);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/incidents/:id
const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      res.status(404);
      throw new Error('Incident not found');
    }
    res.status(200).json({ message: 'Incident deleted successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
};