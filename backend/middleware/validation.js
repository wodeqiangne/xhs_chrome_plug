// Validation middleware for API requests

function validateExtractPayload(req, res, next) {
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'content is required'
    });
  }

  next();
}

function validateSummarizePayload(req, res, next) {
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'content is required'
    });
  }

  // Check if content is too short or too long
  const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
  if (contentStr.length < 10) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'content is too short (minimum 10 characters)'
    });
  }

  if (contentStr.length > 50000) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'content is too long (maximum 50000 characters)'
    });
  }

  next();
}

function validatePublishPayload(req, res, next) {
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'content is required'
    });
  }

  if (content.length > 10000) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'content exceeds maximum length (10000 characters)'
    });
  }

  next();
}

module.exports = {
  validateExtractPayload,
  validateSummarizePayload,
  validatePublishPayload
};
