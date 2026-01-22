const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const chatController = require('../controllers/chatController');
const messageController = require('../controllers/messageController');

router.get('/', verifyToken, chatController.getChats);
router.get('/:chatId', verifyToken, chatController.getChatById);
router.post('/', verifyToken, chatController.createChat);
router.post('/:chatId/messages', verifyToken, messageController.createMessage);
router.patch('/:chatId/title', verifyToken, chatController.updateChatTitle);
router.delete('/:chatId', verifyToken, chatController.deleteChat);

module.exports = router;
