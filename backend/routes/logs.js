const express = require('express');
const logController = require('../controllers/logController');
const authMiddleware = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/', authMiddleware, authorizeRole('admin', 'manager'), logController.ingestLog);
router.get('/', authMiddleware, authorizeRole('admin', 'manager', 'viewer'), logController.queryLogs);
router.delete('/:id', authMiddleware, authorizeRole('admin'), logController.deleteLog);

module.exports = router;