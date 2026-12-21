const Incident = require('../models/Incident');
const { SEVERITY_VALUES, STATUS_VALUES } = require('../models/Incident');

// Escape special regex characters so user search input cannot cause ReDoS or Mongo regex errors
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Pick only allowed incident fields to prevent mass assignment
const buildIncidentPayload = (body = {}, { partial = false } = {}) => {
  const allowedFields = ['title', 'service', 'severity', 'status', 'description', 'rootCause'];
  const payload = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    } else if (!partial && field === 'rootCause') {
      payload[field] = '';
    }
  }

  return payload;
};

// GET /api/incidents/stats
const getIncidentStats = async (req, res, next) => {
  try {
    const grouped = await Incident.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const stats = {
      total: 0,
      Open: 0,
      Investigating: 0,
      Resolved: 0,
    };

    for (const row of grouped) {
      if (row._id in stats) {
        stats[row._id] = row.count;
      }
      stats.total += row.count;
    }

    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents (with optional ?status=, ?severity=, ?search=)
const getIncidents = async (req, res, next) => {
  try {
    const { status, severity, search } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      if (!STATUS_VALUES.includes(status)) {
        return res.status(400).json({
          message: `Invalid status filter. Allowed values: ${STATUS_VALUES.join(', ')}`,
        });
      }
      filter.status = status;
    }

    if (severity && severity !== 'All') {
      if (!SEVERITY_VALUES.includes(severity)) {
        return res.status(400).json({
          message: `Invalid severity filter. Allowed values: ${SEVERITY_VALUES.join(', ')}`,
        });
      }
      filter.severity = severity;
    }

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { service: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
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
      return res.status(404).json({ message: 'Incident not found' });
    }
    res.status(200).json(incident);
  } catch (error) {
    next(error);
  }
};

// POST /api/incidents
const createIncident = async (req, res, next) => {
  try {
    const payload = buildIncidentPayload(req.body);
    if (payload.status === 'Resolved') {
      payload.resolvedAt = new Date();
    }

    const incident = await Incident.create(payload);
    res.status(201).json(incident);
  } catch (error) {
    next(error);
  }
};

// PUT /api/incidents/:id
const updateIncident = async (req, res, next) => {
  try {
    const payload = buildIncidentPayload(req.body, { partial: true });

    if (Object.keys(payload).length === 0) {
      return res.status(400).json({ message: 'No valid fields provided for update' });
    }

    const existing = await Incident.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    if (payload.status !== undefined) {
      if (payload.status === 'Resolved' && existing.status !== 'Resolved') {
        payload.resolvedAt = new Date();
      } else if (payload.status !== 'Resolved' && existing.status === 'Resolved') {
        payload.resolvedAt = null;
      }
    }

    const incident = await Incident.findByIdAndUpdate(req.params.id, payload, {
      returnDocument: 'after',
      runValidators: true,
    });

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
      return res.status(404).json({ message: 'Incident not found' });
    }
    res.status(200).json({ message: 'Incident deleted successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getIncidentStats,
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
  escapeRegex,
  buildIncidentPayload,
};
