const express = require('express');
const router = express.Router();
const { verifyToken, optionalAuth } = require('../middleware/auth');
const communityController = require('../controllers/communityController');

router.get('/', optionalAuth, communityController.getPosts);
router.post('/', verifyToken, communityController.createPost);
router.post('/:id/view', optionalAuth, communityController.incrementView);
router.post('/:id/like', verifyToken, communityController.toggleLike);
router.delete('/:id', verifyToken, communityController.deletePost);

module.exports = router;
