'use strict';

// Allowed internship domains
const DOMAINS = [
  "Cloud Computing",
  "Content Writing",
  "Cyber Security",
  "Data Analytics",
  "Digital Marketing",
  "Full Stack Development",
  "Python Development",
  "UI/UX"
];

// Allowed work modes
const MODES = ['Remote', 'Hybrid', 'On-site'];

// Allowed fields
const FIELDS = [
  'id',
  'title',
  'domain',
  'mode',
  'location',
  'skills',
  'openings',
  'duration_weeks',
  'apply_by',
  'applications_open',
  'summary',
  'team',
  'organisation'
];

// Required fields for creating an internship
const REQUIRED = [
  'id',
  'title',
  'domain',
  'mode',
  'location',
  'skills',
  'openings',
  'duration_weeks',
  'apply_by'
];

// Check whether date is real and follows YYYY-MM-DD
function isRealDate(text) {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return false;
  }

  const d = new Date(`${text}T00:00:00Z`);

  return !Number.isNaN(d.getTime()) &&
    d.toISOString().slice(0, 10) === text;
}

/**
 * Validate internship data.
 * partial = true for PATCH requests.
 */
function validateInternship(body, { partial = false } = {}) {

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return [{ field: 'body', message: 'Send a JSON object' }];
  }

  const errors = [];

  const has = (field) =>
    Object.prototype.hasOwnProperty.call(body, field);

  // Reject unknown fields
  for (const key of Object.keys(body)) {
    if (!FIELDS.includes(key)) {
      errors.push({
        field: key,
        message: 'Unknown field'
      });
    }
  }

  // Check required fields during creation
  if (!partial) {
    for (const field of REQUIRED) {
      if (!has(field)) {
        errors.push({
          field,
          message: 'Required'
        });
      }
    }
  }

  // ID validation
  if (partial && has('id')) {
    errors.push({
      field: 'id',
      message: 'ID cannot be changed'
    });
  } else if (!partial && has('id')) {
    if (typeof body.id !== 'string' || !/^INT-\d{3,}$/.test(body.id)) {
      errors.push({
        field: 'id',
        message: 'Must start with INT- followed by at least 3 digits'
      });
    }
  }

  // Title validation
  if (has('title')) {
    if (
      typeof body.title !== 'string' ||
      body.title.trim().length < 3 ||
      body.title.trim().length > 80
    ) {
      errors.push({
        field: 'title',
        message: '3-80 characters'
      });
    }
  }

  // Domain validation
  if (has('domain') && !DOMAINS.includes(body.domain)) {
    errors.push({
      field: 'domain',
      message: 'Invalid domain'
    });
  }

  // Mode validation
  if (has('mode') && !MODES.includes(body.mode)) {
    errors.push({
      field: 'mode',
      message: 'Must be Remote, Hybrid or On-site'
    });
  }

  // Location validation
  if (has('location')) {
    if (
      typeof body.location !== 'string' ||
      body.location.trim().length < 2 ||
      body.location.trim().length > 60
    ) {
      errors.push({
        field: 'location',
        message: '2-60 characters'
      });
    }
  }

  // Skills validation
  if (has('skills')) {
    if (
      !Array.isArray(body.skills) ||
      body.skills.length < 1 ||
      body.skills.length > 8
    ) {
      errors.push({
        field: 'skills',
        message: 'Must contain 1-8 skills'
      });
    } else {
      body.skills.forEach((skill, index) => {
        if (
          typeof skill !== 'string' ||
          skill.trim().length < 1 ||
          skill.trim().length > 30
        ) {
          errors.push({
            field: `skills[${index}]`,
            message: 'Each skill must be 1-30 characters'
          });
        }
      });
    }
  }

  // Openings validation
  if (has('openings')) {
    if (
      !Number.isInteger(body.openings) ||
      body.openings < 1 ||
      body.openings > 50
    ) {
      errors.push({
        field: 'openings',
        message: 'Must be a whole number between 1 and 50'
      });
    }
  }

  // Duration validation
  if (has('duration_weeks')) {
    if (
      !Number.isInteger(body.duration_weeks) ||
      body.duration_weeks < 1 ||
      body.duration_weeks > 26
    ) {
      errors.push({
        field: 'duration_weeks',
        message: 'Must be a whole number between 1 and 26'
      });
    }
  }

  // Apply-by date validation
  if (has('apply_by') && !isRealDate(body.apply_by)) {
    errors.push({
      field: 'apply_by',
      message: 'Must be a real date in YYYY-MM-DD format'
    });
  }

  // Applications open validation
  if (
    has('applications_open') &&
    typeof body.applications_open !== 'boolean'
  ) {
    errors.push({
      field: 'applications_open',
      message: 'Must be true or false'
    });
  }

  // Optional text fields
  const optionalFields = ['summary', 'team', 'organisation'];

  for (const field of optionalFields) {
    if (has(field)) {
      if (
        typeof body[field] !== 'string' ||
        body[field].length > 300
      ) {
        errors.push({
          field,
          message: 'Must be a string with maximum 300 characters'
        });
      }
    }
  }

  return errors;
}

module.exports = {
  validateInternship,
  isRealDate,
  DOMAINS,
  MODES,
  FIELDS
};