const { getDB } = require('../config/mongoDB');

const UserModel = {
  collection: () => getDB().collection('users'),

  create: async (visitorId, nickname = null) => {
    if (!visitorId) {
      throw new Error('visitorId가 필요합니다.');
    }

    const existingUser = await UserModel.findByVisitorId(visitorId);
    if (existingUser) {
      return existingUser;
    }

    const now = new Date();
    const user = {
      visitorId,
      nickname,
      tokens: 15000,
      createdAt: now,
      lastLoginAt: now,
      updatedAt: now,
    };
    const result = await UserModel.collection().insertOne(user);
    return { ...user, _id: result.insertedId };
  },

  findByVisitorId: async (visitorId) => {
    return await UserModel.collection().findOne({ visitorId });
  },

  update: async (visitorId, updateData) => {
    const result = await UserModel.collection().updateOne(
      { visitorId },
      { 
        $set: { 
          ...updateData, 
          updatedAt: new Date() 
        } 
      }
    );
    return result;
  },

  delete: async (visitorId) => {
    const result = await UserModel.collection().deleteOne({ visitorId });
    return result;
  },

  decrementTokens: async (visitorId, tokensToUse) => {
    const result = await UserModel.collection().updateOne(
      { visitorId, tokens: { $gte: tokensToUse } },
      { 
        $inc: { tokens: -tokensToUse },
        $set: { updatedAt: new Date() }
      }
    );
    return result;
  },

  resetTokens: async (visitorId, newTokens = 15000) => {
    const result = await UserModel.collection().updateOne(
      { visitorId },
      { 
        $set: { 
          tokens: newTokens,
          updatedAt: new Date() 
        } 
      }
    );
    return result;
  },

  updateLastLogin: async (visitorId) => {
    const result = await UserModel.collection().updateOne(
      { visitorId },
      { 
        $set: { 
          lastLoginAt: new Date(),
          updatedAt: new Date() 
        } 
      }
    );
    return result;
  },
};

module.exports = UserModel;