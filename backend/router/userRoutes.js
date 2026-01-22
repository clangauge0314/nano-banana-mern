const express = require('express');
const router = express.Router();
const { verifyToken, optionalAuth } = require('../middleware/auth');
const userController = require('../controllers/userController');
const tokenController = require('../controllers/tokenController');

router.get('/', userController.getUser);
router.post('/', userController.createUser);
router.patch('/nickname', verifyToken, userController.updateNickname);
router.put('/', verifyToken, userController.updateUser);
router.delete('/', verifyToken, userController.deleteUser);
router.post('/use-tokens', verifyToken, tokenController.useTokens);
router.post('/reset-tokens', verifyToken, tokenController.resetTokens);
router.get('/tokens', verifyToken, tokenController.getTokens);
router.get('/token-history', verifyToken, tokenController.getTokenHistory);
router.post('/refresh-token', optionalAuth, userController.refreshToken);

module.exports = router;
