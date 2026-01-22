const ChatModel = require('../models/Chat');
const MessageModel = require('../models/Message');

const getChats = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const limit = parseInt(req.query.limit) || 50;
    const chats = await ChatModel.findByVisitorId(visitorId, limit);

    const chatsWithSummary = await Promise.all(
      chats.map(async (chat) => {
        const lastMessage = await MessageModel.getLastMessageByChatId(chat._id.toString());
        const messageCount = await MessageModel.getMessageCountByChatId(chat._id.toString());
        
        return {
          id: chat._id.toString(),
          title: chat.title,
          lastMessage: lastMessage 
            ? (lastMessage.content || '').substring(0, 100)
            : '',
          timestamp: chat.lastMessageAt 
            ? new Date(chat.lastMessageAt).toISOString()
            : chat.createdAt 
            ? new Date(chat.createdAt).toISOString()
            : new Date().toISOString(),
          messageCount,
        };
      })
    );

    res.json({ success: true, chats: chatsWithSummary });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const getChatById = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const { chatId } = req.params;

    const chat = await ChatModel.findByIdAndVisitorId(chatId, visitorId);

    if (!chat) {
      return res.status(404).json({ error: '채팅을 찾을 수 없습니다.' });
    }

    const messages = await MessageModel.findByChatIdAndVisitorId(chatId, visitorId);
    const formattedMessages = messages.map(msg => ({
      id: msg.id,
      role: msg.role,
      content: msg.content,
      imageUrl: msg.imageUrl || null,
      generationOptions: msg.generationOptions || null,
      tokensUsed: msg.tokensUsed || null,
      textResponse: msg.textResponse || null,
      timestamp: msg.timestamp,
      isRemix: msg.isRemix || false,
      originalImageUrl: msg.originalImageUrl || null,
      originalPrompt: msg.originalPrompt || null,
      inputImageUrl: msg.inputImageUrl || null,
    }));

    res.json({
      success: true,
      chat: {
        id: chat._id.toString(),
        title: chat.title,
        messages: formattedMessages,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
        lastMessageAt: chat.lastMessageAt,
      },
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const createChat = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const { title } = req.body;

    const chat = await ChatModel.create(visitorId, title || null);

    res.status(201).json({
      success: true,
      chat: {
        id: chat._id.toString(),
        title: chat.title,
        messages: [],
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
      },
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const updateChatTitle = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const { chatId } = req.params;
    const { title } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: '제목이 필요합니다.' });
    }

    const result = await ChatModel.updateTitle(chatId, title.trim(), visitorId);

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: '채팅을 찾을 수 없습니다.' });
    }

    res.json({
      success: true,
      message: '제목이 업데이트되었습니다.',
    });
  } catch (error) {
    console.error('Error:', error);
    if (error.message === 'Invalid chatId') {
      return res.status(400).json({ error: '올바르지 않은 chatId입니다.' });
    }
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const deleteChat = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const { chatId } = req.params;

    const result = await ChatModel.delete(chatId, visitorId);

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: '채팅을 찾을 수 없습니다.' });
    }

    res.json({
      success: true,
      message: '채팅이 삭제되었습니다.',
    });
  } catch (error) {
    console.error('Error:', error);
    if (error.message === 'Invalid chatId') {
      return res.status(400).json({ error: '올바르지 않은 chatId입니다.' });
    }
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

module.exports = {
  getChats,
  getChatById,
  createChat,
  updateChatTitle,
  deleteChat
};

