const { getDB } = require('../config/mongoDB');
const { ObjectId } = require('mongodb');

const ChatModel = {
  collection: () => getDB().collection('chats'),

  create: async (visitorId, title = null) => {
    const now = new Date();
    const chat = {
      visitorId,
      title: title || `새 채팅 ${new Date().toLocaleString('ko-KR')}`,
      lastMessageAt: null,
      createdAt: now,
      updatedAt: now,
    };
    const result = await ChatModel.collection().insertOne(chat);
    return { ...chat, _id: result.insertedId };
  },

  findByVisitorId: async (visitorId, limit = 50) => {
    return await ChatModel.collection()
      .find({ visitorId })
      .sort({ lastMessageAt: -1, createdAt: -1 })
      .limit(limit)
      .toArray();
  },

  findById: async (chatId) => {
    if (!ObjectId.isValid(chatId)) {
      return null;
    }
    return await ChatModel.collection().findOne({ _id: new ObjectId(chatId) });
  },

  findByIdAndVisitorId: async (chatId, visitorId) => {
    if (!ObjectId.isValid(chatId)) {
      return null;
    }
    return await ChatModel.collection().findOne({
      _id: new ObjectId(chatId),
      visitorId,
    });
  },

  updateLastMessage: async (chatId, title = null) => {
    if (!ObjectId.isValid(chatId)) {
      throw new Error('Invalid chatId');
    }

    const updateData = {
      $set: {
        lastMessageAt: new Date(),
        updatedAt: new Date(),
      },
    };

    if (title) {
      updateData.$set.title = title;
    }

    const result = await ChatModel.collection().updateOne(
      { _id: new ObjectId(chatId) },
      updateData
    );

    if (result.matchedCount === 0) {
      throw new Error('Chat not found');
    }

    return result;
  },

  updateTitle: async (chatId, title, visitorId = null) => {
    if (!ObjectId.isValid(chatId)) {
      throw new Error('Invalid chatId');
    }

    const filter = { _id: new ObjectId(chatId) };
    if (visitorId) {
      filter.visitorId = visitorId;
    }

    const result = await ChatModel.collection().updateOne(
      filter,
      {
        $set: {
          title: title.trim(),
          updatedAt: new Date(),
        },
      }
    );

    return result;
  },

  delete: async (chatId, visitorId) => {
    if (!ObjectId.isValid(chatId)) {
      throw new Error('Invalid chatId');
    }

    const chat = await ChatModel.findByIdAndVisitorId(chatId, visitorId);
    if (!chat) {
      return { deletedCount: 0 };
    }

    const MessageModel = require('./Message');
    const messages = await MessageModel.findByChatId(chatId);

    const cloudinary = require('cloudinary').v2;
    const imageUrls = messages
      .filter(msg => msg.imageUrl && typeof msg.imageUrl === 'string')
      .map(msg => msg.imageUrl);

    for (const imageUrl of imageUrls) {
      try {
        const publicIdMatch = imageUrl.match(/\/upload(?:\/v\d+)?\/(.+?)(?:\.[^.]+)?$/);
        if (publicIdMatch && publicIdMatch[1]) {
          const publicId = publicIdMatch[1];
          await cloudinary.uploader.destroy(publicId);
          console.log('Cloudinary 이미지 삭제 성공:', publicId);
        }
      } catch (error) {
        console.error('Cloudinary 이미지 삭제 실패:', imageUrl, error);
      }
    }

    await MessageModel.deleteByChatId(chatId);

    const CommunityModel = require('./Community');
    await CommunityModel.deleteByChatId(chatId, visitorId);

    const result = await ChatModel.collection().deleteOne({
      _id: new ObjectId(chatId),
      visitorId,
    });

    return result;
  },

  deleteByVisitorId: async (visitorId) => {
    const result = await ChatModel.collection().deleteMany({ visitorId });
    return result;
  },

};

module.exports = ChatModel;

