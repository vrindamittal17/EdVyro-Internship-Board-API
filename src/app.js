'use strict';

const express = require('express');
const { validateInternship } = require('./validate');
const { toRow, COLUMNS } = require('./db');

const PAGE_SIZE_DEFAULT = 10;
const PAGE_SIZE_MAX = 50;

function ok(res, data, extra = {}, code = 200) {
  return res.status(code).json({ status: 'ok', data, ...extra });
}

function fail(res, code, errorCode, message, details) {
  const error = { code: errorCode, message };
  if (details) error.details = details;
  return res.status(code).json({ status: 'error', error });
}

function toApi(row) {
  return {
    ...row,
    skills: JSON.parse(row.skills),
    applications_open: row.applications_open === 1
  };
}

function createApp(db) {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (req, res) => {
    return ok(res, { uptime_s: Math.round(process.uptime()) });
  });

  // GET all internships with search, filters and pagination
  app.get('/api/internships', (req, res) => {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const pageSize = req.query.pageSize === undefined
      ? PAGE_SIZE_DEFAULT
      : Number(req.query.pageSize);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(pageSize) ||
      pageSize < 1 ||
      pageSize > PAGE_SIZE_MAX
    ) {
      return fail(
        res,
        400,
        'VALIDATION_ERROR',
        'Invalid pagination values',
        [{ field: 'page or pageSize', message: 'page must be >= 1 and pageSize must be between 1 and 50' }]
      );
    }

    const conditions = [];
    const params = [];

    if (req.query.q) {
      conditions.push('(title LIKE ? OR skills LIKE ?)');
      params.push(`%${req.query.q}%`, `%${req.query.q}%`);
    }

    if (req.query.domain) {
      conditions.push('domain = ?');
      params.push(req.query.domain);
    }

    if (req.query.mode) {
      conditions.push('mode = ?');
      params.push(req.query.mode);
    }

    const where = conditions.length
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const count = db.prepare(
      `SELECT COUNT(*) AS n FROM internships ${where}`
    ).get(...params);

    const total = count.n;
    const totalPages = Math.ceil(total / pageSize);
    const offset = (page - 1) * pageSize;

    const rows = db.prepare(
      `SELECT * FROM internships ${where} ORDER BY id LIMIT ? OFFSET ?`
    ).all(...params, pageSize, offset);

    return ok(
      res,
      rows.map(toApi),
      {
        pagination: {
          page,
          pageSize,
          total,
          totalPages
        }
      }
    );
  });

  // GET one internship
  app.get('/api/internships/:id', (req, res) => {
    const row = db.prepare(
      'SELECT * FROM internships WHERE id = ?'
    ).get(req.params.id);

    if (!row) {
      return fail(res, 404, 'NOT_FOUND', 'Internship not found');
    }

    return ok(res, toApi(row));
  });

  // CREATE internship
  app.post('/api/internships', (req, res) => {
    const errors = validateInternship(req.body);

    if (errors.length) {
      return fail(
        res,
        400,
        'VALIDATION_ERROR',
        'Some fields are not valid',
        errors
      );
    }

    const existing = db.prepare(
      'SELECT id FROM internships WHERE id = ?'
    ).get(req.body.id);

    if (existing) {
      return fail(res, 409, 'CONFLICT', 'Internship ID already exists');
    }

    const values = toRow(req.body);

    db.prepare(
      `INSERT INTO internships (${COLUMNS.join(', ')})
       VALUES (${COLUMNS.map(() => '?').join(', ')})`
    ).run(...values);

    const newRow = db.prepare(
      'SELECT * FROM internships WHERE id = ?'
    ).get(req.body.id);

    res.location(`/api/internships/${req.body.id}`);

    return ok(res, toApi(newRow), {}, 201);
  });

  // UPDATE internship
  app.patch('/api/internships/:id', (req, res) => {
    const oldRow = db.prepare(
      'SELECT * FROM internships WHERE id = ?'
    ).get(req.params.id);

    if (!oldRow) {
      return fail(res, 404, 'NOT_FOUND', 'Internship not found');
    }

    const errors = validateInternship(req.body, { partial: true });

    if (errors.length) {
      return fail(
        res,
        400,
        'VALIDATION_ERROR',
        'Some fields are not valid',
        errors
      );
    }

    const changes = { ...req.body };

    if (Object.prototype.hasOwnProperty.call(changes, 'id')) {
      return fail(
        res,
        400,
        'VALIDATION_ERROR',
        'Internship ID cannot be changed',
        [{ field: 'id', message: 'ID cannot be changed' }]
      );
    }

    const oldItem = toApi(oldRow);
    const updatedItem = { ...oldItem, ...changes };

    const values = toRow(updatedItem);

    const updateColumns = COLUMNS.filter((column) => column !== 'id');

    const updateValues = updateColumns.map((column) => {
      return values[COLUMNS.indexOf(column)];
    });

    db.prepare(
      `UPDATE internships
       SET ${updateColumns.map((column) => `${column} = ?`).join(', ')}
       WHERE id = ?`
    ).run(...updateValues, req.params.id);

    const updatedRow = db.prepare(
      'SELECT * FROM internships WHERE id = ?'
    ).get(req.params.id);

    return ok(res, toApi(updatedRow));
  });

  // DELETE internship
  app.delete('/api/internships/:id', (req, res) => {
    const result = db.prepare(
      'DELETE FROM internships WHERE id = ?'
    ).run(req.params.id);

    if (result.changes === 0) {
      return fail(res, 404, 'NOT_FOUND', 'Internship not found');
    }

    return res.status(204).end();
  });

  // Unknown routes
  app.use((req, res) => {
    return fail(res, 404, 'NOT_FOUND', 'No such route');
  });

  // Error handling
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return fail(res, 400, 'BAD_JSON', 'The request body is not valid JSON');
    }

    if (err.type === 'entity.too.large') {
      return fail(res, 413, 'TOO_LARGE', 'The request body is too large');
    }

    console.error('Unexpected error:', err.message);

    return fail(res, 500, 'SERVER_ERROR', 'Something went wrong');
  });

  return app;
}

module.exports = {
  createApp,
  ok,
  fail,
  toApi,
  PAGE_SIZE_DEFAULT,
  PAGE_SIZE_MAX,
  COLUMNS,
  toRow
};