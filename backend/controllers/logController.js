const logService = require('../services/logService');

class LogController {
  // Handle log ingestion requests
  async ingestLog(req, res) {
    try {
      const { level, message, resourceId, timestamp } = req.body;

      // Basic validation for required fields
      if (!level || !message || !resourceId || !timestamp) {
        return res.status(400).json({ error: 'Missing required fields: level, message, resourceId, timestamp' });
      }

      // Validate log level
      if (!['error', 'warn', 'info', 'debug'].includes(level)) {
        return res.status(400).json({ error: 'Level must be one of: error, warn, info, debug' });
      }

      // Save log to database
      await logService.ingestLog(req.body);

      res.status(200).json({ message: 'Log ingested successfully' });
    } catch (err) {
      console.error('Ingestion error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Handle log query requests with filters and pagination
  async queryLogs(req, res) {
    try {
      const filters = {};
      const { level, message, resourceId, timestampStart, timestampEnd, traceId, spanId, commit, parentResourceId, limit = 100, offset = 0 } = req.query;

      // Build filters from query parameters
      if (level) filters.level = level;
      if (message) filters.message = message;
      if (resourceId) filters.resourceId = resourceId;
      if (timestampStart) filters.timestampStart = timestampStart;
      if (timestampEnd) filters.timestampEnd = timestampEnd;
      if (traceId) filters.traceId = traceId;
      if (spanId) filters.spanId = spanId;
      if (commit) filters.commit = commit;
      if (parentResourceId) filters['metadata.parentResourceId'] = parentResourceId;

      // Query logs with pagination
      const { logs, total } = await logService.queryLogs(filters, parseInt(limit), parseInt(offset));

      res.json({
        logs,
        pagination: {
          total,
          limit: parseInt(limit),
          offset: parseInt(offset),
          hasMore: parseInt(offset) + logs.length < total
        }
      });
    } catch (err) {
      console.error('Query error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteLog(req, res) {
    try {
      const { id } = req.params;
      await logService.deleteLog(id);
      res.json({ message: 'Log deleted successfully' });
    } catch (err) {
      console.error('Delete error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

module.exports = new LogController();