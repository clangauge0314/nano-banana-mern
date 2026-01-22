const ChatModel = require('../models/Chat');
const MessageModel = require('../models/Message');

const createMessage = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const { chatId } = req.params;
    const { role, content, imageUrl, generationOptions, tokensUsed, textResponse, isRemix, originalImageUrl, originalPrompt, inputImageUrl } = req.body;
    
    if (!visitorId) {
      return res.status(400).json({ error: 'visitorId가 필요합니다.' });
    }

    if (!role || !['user', 'assistant'].includes(role)) {
      return res.status(400).json({ error: '올바른 role이 필요합니다. (user 또는 assistant)' });
    }

    if (!content && !imageUrl) {
      return res.status(400).json({ error: 'content 또는 imageUrl이 필요합니다.' });
    }

    const chat = await ChatModel.findByIdAndVisitorId(chatId, visitorId);

    if (!chat) {
      return res.status(404).json({ error: '채팅을 찾을 수 없습니다.' });
    }

    const message = await MessageModel.create(chatId, visitorId, {
      role,
      content: content || '',
      imageUrl: imageUrl || null,
      generationOptions: generationOptions || null,
      tokensUsed: tokensUsed || null,
      textResponse: textResponse || null,
      isRemix: isRemix || false,
      originalImageUrl: originalImageUrl || null,
      originalPrompt: originalPrompt || null,
      inputImageUrl: inputImageUrl || null,
    });

    let titleToUpdate = null;
    if (role === 'user' && content) {
      titleToUpdate = content.length > 50 ? content.substring(0, 50) + '...' : content;
    }

    await ChatModel.updateLastMessage(chatId, titleToUpdate);

    res.status(201).json({
      success: true,
      message: {
        id: message.id,
        role: message.role,
        content: message.content,
        imageUrl: message.imageUrl,
        generationOptions: message.generationOptions,
        tokensUsed: message.tokensUsed,
        textResponse: message.textResponse,
        timestamp: message.timestamp,
        isRemix: message.isRemix,
        originalImageUrl: message.originalImageUrl,
        originalPrompt: message.originalPrompt,
        inputImageUrl: message.inputImageUrl,
      },
    });
  } catch (error) {
    console.error('Error:', error);
    if (error.message === 'Chat not found' || error.message === 'Invalid chatId') {
      return res.status(404).json({ error: '채팅을 찾을 수 없습니다.' });
    }
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

module.exports = {
  createMessage
};

