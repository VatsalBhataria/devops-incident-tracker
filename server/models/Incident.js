const mongoose = require('mongoose');

const SEVERITY_VALUES = ['Low', 'Medium', 'High', 'Critical'];
const STATUS_VALUES = ['Open', 'Investigating', 'Resolved'];

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    service: {
      type: String,
      required: [true, 'Affected service is required'],
      trim: true,
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    severity: {
      type: String,
      enum: {
        values: SEVERITY_VALUES,
        message: 'Severity must be one of: Low, Medium, High, Critical',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: {
        values: STATUS_VALUES,
        message: 'Status must be one of: Open, Investigating, Resolved',
      },
      default: 'Open',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    rootCause: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Root cause notes cannot exceed 2000 characters'],
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

incidentSchema.index({ createdAt: -1 });
incidentSchema.index({ status: 1, severity: 1 });

const Incident = mongoose.model('Incident', incidentSchema);

module.exports = Incident;
module.exports.SEVERITY_VALUES = SEVERITY_VALUES;
module.exports.STATUS_VALUES = STATUS_VALUES;
