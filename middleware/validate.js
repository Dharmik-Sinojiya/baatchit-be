/**
 * Lightweight request validation middleware.
 * Uses simple checks — no external library needed.
 */

// Validate that required fields exist and are non-empty strings
const requireFields = (...fields) => (req, res, next) => {
  const missing = fields.filter(f => {
    const val = req.body[f];
    return val === undefined || val === null || String(val).trim() === '';
  });

  if (missing.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Missing required fields: ${missing.join(', ')}`,
    });
  }
  next();
};

// Sanitize strings (strip leading/trailing whitespace)
const sanitizeBody = (req, res, next) => {
  Object.keys(req.body).forEach(key => {
    if (typeof req.body[key] === 'string') {
      req.body[key] = req.body[key].trim();
    }
  });
  next();
};

// Validate MongoDB ObjectId format
const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const id = req.params[paramName];
  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    return res.status(400).json({ success: false, message: `Invalid ${paramName} format.` });
  }
  next();
};

// Validate pagination query params
const validatePagination = (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  req.pagination = { page, limit, skip: (page - 1) * limit };
  next();
};

module.exports = { requireFields, sanitizeBody, validateObjectId, validatePagination };
