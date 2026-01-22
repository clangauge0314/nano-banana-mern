const { getDB } = require('../config/mongoDB');

const TokenModel = {
  collection: () => getDB().collection('tokens'),

  create: async (visitorId, tokensUsed, chatId = null, metadata = {}) => {
    const now = new Date();
    const tokenRecord = {
      visitorId,
      tokensUsed,
      chatId,
      metadata,
      createdAt: now,
    };
    const result = await TokenModel.collection().insertOne(tokenRecord);
    return { ...tokenRecord, _id: result.insertedId };
  },

  findByVisitorId: async (visitorId, limit = 100) => {
    return await TokenModel.collection()
      .find({ visitorId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  },

  getTotalTokensUsed: async (visitorId) => {
    const result = await TokenModel.collection().aggregate([
      { $match: { visitorId } },
      { $group: { _id: null, total: { $sum: '$tokensUsed' } } }
    ]).toArray();
    return result.length > 0 ? result[0].total : 0;
  },

  deleteByVisitorId: async (visitorId) => {
    const result = await TokenModel.collection().deleteMany({ visitorId });
    return result;
  },
};

module.exports = TokenModel;
