const { getDB } = require('../config/mongoDB');
const { ObjectId } = require('mongodb');

const MessageModel = {
  collection: () => getDB().collection('messages'),

  create: async (chatId, visitorId, messageData) => {
    const now = new Date();
    const message = {
      chatId: new ObjectId(chatId),
      visitorId,
      id: messageData.id || new ObjectId().toString(),
      role: messageData.role,
      content: messageData.content || '',
      imageUrl: messageData.imageUrl || null,
      generationOptions: messageData.generationOptions || null,
      tokensUsed: messageData.tokensUsed || null,
      textResponse: messageData.textResponse || null,
      isRemix: messageData.isRemix || false,
      originalImageUrl: messageData.originalImageUrl || null,
      originalPrompt: messageData.originalPrompt || null,
      inputImageUrl: messageData.inputImageUrl || null,
      timestamp: messageData.timestamp || now.toISOString(),
      createdAt: now,
    };
    const result = await MessageModel.collection().insertOne(message);
    return { ...message, _id: result.insertedId };
  },

  findByChatId: async (chatId, limit = 100) => {
    if (!ObjectId.isValid(chatId)) {
      return [];
    }
    return await MessageModel.collection()
      .find({ chatId: new ObjectId(chatId) })
      .sort({ createdAt: 1 })
      .limit(limit)
      .toArray();
  },

  findById: async (messageId) => {
    if (!ObjectId.isValid(messageId)) {
      return null;
    }
    return await MessageModel.collection().findOne({ _id: new ObjectId(messageId) });
  },

  findByIdAndVisitorId: async (messageId, visitorId) => {
    if (!ObjectId.isValid(messageId)) {
      return null;
    }
    return await MessageModel.collection().findOne({
      _id: new ObjectId(messageId),
      visitorId,
    });
  },

  findByChatIdAndVisitorId: async (chatId, visitorId) => {
    if (!ObjectId.isValid(chatId)) {
      return [];
    }
    return await MessageModel.collection()
      .find({
        chatId: new ObjectId(chatId),
        visitorId,
      })
      .sort({ createdAt: 1 })
      .toArray();
  },

  getLastMessageByChatId: async (chatId) => {
    if (!ObjectId.isValid(chatId)) {
      return null;
    }
    return await MessageModel.collection()
      .findOne(
        { chatId: new ObjectId(chatId) },
        { sort: { createdAt: -1 } }
      );
  },

  deleteByChatId: async (chatId) => {
    if (!ObjectId.isValid(chatId)) {
      return { deletedCount: 0 };
    }
    const result = await MessageModel.collection().deleteMany({
      chatId: new ObjectId(chatId),
    });
    return result;
  },

  deleteById: async (messageId, visitorId) => {
    if (!ObjectId.isValid(messageId)) {
      throw new Error('Invalid messageId');
    }
    const result = await MessageModel.collection().deleteOne({
      _id: new ObjectId(messageId),
      visitorId,
    });
    return result;
  },

  getMessageCountByChatId: async (chatId) => {
    if (!ObjectId.isValid(chatId)) {
      return 0;
    }
    return await MessageModel.collection().countDocuments({
      chatId: new ObjectId(chatId),
    });
  },
};

module.exports = MessageModel;

