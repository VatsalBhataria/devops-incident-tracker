const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const Incident = require('../models/Incident');
const { escapeRegex, buildIncidentPayload } = require('../controllers/incidentController');
const errorHandler = require('../middleware/errorHandler');

function createMockRes() {
  return {
    statusCode: 200,
    headersSent: false,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      this.headersSent = true;
      return this;
    },
  };
}

async function getValidationError(doc) {
  try {
    await doc.validate();
    return null;
  } catch (err) {
    return err;
  }
}

describe('Incident model validation', () => {
  it('accepts a valid incident document and applies defaults', async () => {
    const doc = new Incident({
      title: 'API Gateway 502 Spike',
      service: 'api-gateway',
      description: 'Elevated 502 responses observed in ap-south-1.',
    });

    const err = await getValidationError(doc);
    assert.equal(err, null);
    assert.equal(doc.severity, 'Medium');
    assert.equal(doc.status, 'Open');
    assert.equal(doc.rootCause, '');
    assert.equal(doc.resolvedAt, null);
  });

  it('rejects missing required fields', async () => {
    const doc = new Incident({});
    const err = await getValidationError(doc);
    assert.ok(err);
    assert.ok(err.errors.title);
    assert.ok(err.errors.service);
    assert.ok(err.errors.description);
  });

  it('rejects invalid severity and status enums', async () => {
    const doc = new Incident({
      title: 'DB timeout',
      service: 'postgres',
      description: 'Connection pool exhausted',
      severity: 'Blocker',
      status: 'Closed',
    });

    const err = await getValidationError(doc);
    assert.ok(err);
    assert.ok(err.errors.severity);
    assert.ok(err.errors.status);
  });

  it('rejects title exceeding 120 characters', async () => {
    const doc = new Incident({
      title: 'A'.repeat(121),
      service: 'auth-service',
      description: 'Long title test',
    });

    const err = await getValidationError(doc);
    assert.ok(err);
    assert.ok(err.errors.title);
  });

  it('trims whitespace-only required strings and rejects them', async () => {
    const doc = new Incident({
      title: '   ',
      service: '  ',
      description: '   ',
    });

    const err = await getValidationError(doc);
    assert.ok(err);
    assert.ok(err.errors.title);
    assert.ok(err.errors.service);
    assert.ok(err.errors.description);
  });
});

describe('Controller helpers', () => {
  it('escapes regex metacharacters safely for search queries', () => {
    const input = 'api.*(v2)+[test]?^$';
    const escaped = escapeRegex(input);
    const regex = new RegExp(escaped, 'i');
    assert.equal(regex.test('API.*(v2)+[test]?^$'), true);
    assert.equal(regex.test('apiv2test'), false);
  });

  it('whitelists allowed incident fields and ignores unexpected keys', () => {
    const payload = buildIncidentPayload({
      title: 'Cache miss spike',
      service: 'redis-cluster',
      severity: 'High',
      status: 'Investigating',
      description: 'Hit ratio dropped below 60%',
      isAdmin: true,
      _id: 'fake-id',
      resolvedAt: '2020-01-01T00:00:00.000Z',
    });

    assert.deepEqual(payload, {
      title: 'Cache miss spike',
      service: 'redis-cluster',
      severity: 'High',
      status: 'Investigating',
      description: 'Hit ratio dropped below 60%',
      rootCause: '',
    });
  });

  it('returns only provided allowed fields in partial update mode', () => {
    const payload = buildIncidentPayload({ status: 'Resolved', extra: 'nope' }, { partial: true });
    assert.deepEqual(payload, { status: 'Resolved' });
  });
});

describe('Error handler middleware', () => {
  it('maps Mongoose CastError on ObjectId to HTTP 400', () => {
    const castError = new mongoose.Error.CastError('ObjectId', 'bad-id', '_id');
    const res = createMockRes();
    errorHandler(castError, {}, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, 'Invalid incident ID format');
  });

  it('maps Mongoose ValidationError to HTTP 400 with joined messages', async () => {
    const doc = new Incident({});
    const validationError = await getValidationError(doc);
    const res = createMockRes();
    errorHandler(validationError, {}, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /Incident title is required/);
    assert.match(res.body.message, /Affected service is required/);
    assert.match(res.body.message, /Description is required/);
  });

  it('maps malformed JSON SyntaxError to HTTP 400', () => {
    const syntaxErr = new SyntaxError('Unexpected token');
    syntaxErr.status = 400;
    syntaxErr.body = '{invalid}';
    const res = createMockRes();
    errorHandler(syntaxErr, {}, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, 'Invalid JSON payload in request body');
  });

  it('maps duplicate key error (11000) to HTTP 409', () => {
    const dupErr = new Error('Duplicate key');
    dupErr.code = 11000;
    const res = createMockRes();
    errorHandler(dupErr, {}, res, () => {});
    assert.equal(res.statusCode, 409);
  });
});

describe('HTTP routes (without DB)', () => {
  it('responds 200 on GET /api/health, 404 on unknown route, 400 on invalid filter', async () => {
    const app = require('../server');
    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const { port } = server.address();
      const base = `http://127.0.0.1:${port}`;

      const healthRes = await fetch(`${base}/api/health`);
      assert.equal(healthRes.status, 200);
      const healthBody = await healthRes.json();
      assert.equal(healthBody.status, 'ok');

      const notFoundRes = await fetch(`${base}/api/unknown-route`);
      assert.equal(notFoundRes.status, 404);
      const notFoundBody = await notFoundRes.json();
      assert.match(notFoundBody.message, /Route not found/);

      const invalidStatusRes = await fetch(`${base}/api/incidents?status=Invalid`);
      assert.equal(invalidStatusRes.status, 400);
      const invalidStatusBody = await invalidStatusRes.json();
      assert.match(invalidStatusBody.message, /Invalid status filter/);

      const invalidSevRes = await fetch(`${base}/api/incidents?severity=Extreme`);
      assert.equal(invalidSevRes.status, 400);
      const invalidSevBody = await invalidSevRes.json();
      assert.match(invalidSevBody.message, /Invalid severity filter/);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
