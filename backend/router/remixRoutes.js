const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const remixController = require('../controllers/remixController');

router.post('/remix', verifyToken, remixController.remixImage);

module.exports = router;
