const express = require('express');
const router = express.Router();
const { handleProcessRequest } = require('../controllers/orchestrationController');

// Support both /chat and /process for backwards compatibility
router.post('/chat', handleProcessRequest);
router.post('/process', handleProcessRequest);

module.exports = router;
