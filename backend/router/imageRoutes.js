const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const imageController = require('../controllers/imageController');

router.post('/generate', verifyToken, imageController.generateImage);

module.exports = router;
