const Log = require('../models/Log');

class LogService {
  // Save a new log entry to the database
  async ingestLog(logData) {
    try {
      const log = new Log(logData);
      await log.save();
    } catch (error) {
      console.error('Error saving log:', error);
      throw error; // Let the controller handle the error
    }
  }

  // Query logs with filters and pagination
  async queryLogs(filters, limit = 100, offset = 0) {
    const query = {};

    // Build MongoDB query from filters
    if (filters.level) query.level = filters.level;
    // Use regex for substring matching on string fields (case-insensitive)
    if (filters.resourceId) query.resourceId = { $regex: filters.resourceId, $options: 'i' };
    if (filters.traceId) query.traceId = { $regex: filters.traceId, $options: 'i' };
    if (filters.spanId) query.spanId = { $regex: filters.spanId, $options: 'i' };
    if (filters.commit) query.commit = { $regex: filters.commit, $options: 'i' };
    if (filters['metadata.parentResourceId']) query['metadata.parentResourceId'] = { $regex: filters['metadata.parentResourceId'], $options: 'i' };

    // Date range filtering
    if (filters.timestampStart || filters.timestampEnd) {
      query.timestamp = {};
      if (filters.timestampStart) query.timestamp.$gte = new Date(filters.timestampStart);
      if (filters.timestampEnd) query.timestamp.$lte = new Date(filters.timestampEnd);
    }

    let mongoQuery = Log.find(query).sort({ timestamp: -1 }).skip(offset).limit(limit);
    let countQuery = query;

    // Full-text search for message field
    if (filters.message) {
      countQuery = { ...query, $text: { $search: filters.message } };
      mongoQuery = Log.find(countQuery)
        .sort({ score: { $meta: 'textScore' }, timestamp: -1 })
        .skip(offset)
        .limit(limit);
    }

    const logs = await mongoQuery;
    const total = await Log.countDocuments(countQuery);

    return { logs, total };
  }

  // Delete a log entry by ID
  async deleteLog(id) {
    return Log.findByIdAndDelete(id);
  }
}

module.exports = new LogService();