const FIELDS = {
  name: {
    required: true,
    check: (v) => typeof v === 'string' && v.trim().length > 0,
    message: 'name must be a non-empty string',
  },
  category: {
    required: true,
    check: (v) => typeof v === 'string' && v.trim().length > 0,
    message: 'category must be a non-empty string',
  },
  price: {
    required: true,
    check: (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0,
    message: 'price must be a number greater than or equal to 0',
  },
  inStock: {
    check: (v) => typeof v === 'boolean',
    message: 'inStock must be a boolean',
  },
};

// partial = false: POST/PUT (required fields must be sent, optional ones are checked if sent)
// partial = true: PATCH (only the fields that were sent are checked)
function validateProduct(body, { partial = false } = {}) {
  const errors = [];
  const value = {};

  for (const [field, rule] of Object.entries(FIELDS)) {
    const sent = Object.hasOwn(body, field);

    if (!sent) {
      if (rule.required && !partial) {
        errors.push(`${field} is required`);
      }
      continue;
    }

    if (!rule.check(body[field])) {
      errors.push(rule.message);
      continue;
    }

    value[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
  }

  return { errors, value };
}

module.exports = { validateProduct };
