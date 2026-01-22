const { getDB } = require('../config/mongoDB');
const { ObjectId } = require('mongodb');

const CommunityModel = {
  collection: () => getDB().collection('community'),

  create: async (postData) => {
    const now = new Date();
    const post = {
      visitorId: postData.visitorId,
      nickname: postData.nickname,
      imageUrl: postData.imageUrl,
      prompt: postData.prompt,
      model: postData.model,
      tokensUsed: postData.tokensUsed,
      generationOptions: postData.generationOptions || {},
      likes: [],
      views: [],
      isRemix: postData.isRemix || false,
      originalImageUrl: postData.originalImageUrl || null,
      originalPrompt: postData.originalPrompt || null,
      inputImageUrl: postData.inputImageUrl || null,
      chatId: postData.chatId ? new ObjectId(postData.chatId) : null,
      messageId: postData.messageId || null,
      createdAt: now,
      updatedAt: now,
    };
    const result = await CommunityModel.collection().insertOne(post);
    return { ...post, _id: result.insertedId };
  },

  findAll: async (limit = 20, skip = 0, sortBy = 'createdAt', sortOrder = -1, searchQuery = '') => {
    const query = {};
    
    if (searchQuery && searchQuery.trim()) {
      query.$or = [
        { prompt: { $regex: searchQuery.trim(), $options: 'i' } },
        { model: { $regex: searchQuery.trim(), $options: 'i' } },
        { nickname: { $regex: searchQuery.trim(), $options: 'i' } }
      ];
    }

    let sort = {};
    if (sortBy === 'likes') {
      sort = { likes: sortOrder, createdAt: -1 };
    } else if (sortBy === 'views') {
      sort = { views: sortOrder, createdAt: -1 };
    } else {
      sort = { createdAt: sortOrder };
    }

    return await CommunityModel.collection()
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .toArray();
  },

  count: async (searchQuery = '') => {
    const query = {};
    
    if (searchQuery && searchQuery.trim()) {
      query.$or = [
        { prompt: { $regex: searchQuery.trim(), $options: 'i' } },
        { model: { $regex: searchQuery.trim(), $options: 'i' } },
        { nickname: { $regex: searchQuery.trim(), $options: 'i' } }
      ];
    }

    return await CommunityModel.collection().countDocuments(query);
  },

  findById: async (id) => {
    if (!ObjectId.isValid(id)) return null;
    return await CommunityModel.collection().findOne({ _id: new ObjectId(id) });
  },

  incrementViews: async (id, visitorId) => {
    if (!ObjectId.isValid(id)) return null;
    return await CommunityModel.collection().updateOne(
      { _id: new ObjectId(id) },
      { $addToSet: { views: visitorId } }
    );
  },
  
  toggleLike: async (id, visitorId) => {
    if (!ObjectId.isValid(id)) return null;
    
    const post = await CommunityModel.collection().findOne({ _id: new ObjectId(id) });
    if (!post) return null;

    const hasLiked = post.likes && post.likes.includes(visitorId);

    if (hasLiked) {
      return await CommunityModel.collection().updateOne(
        { _id: new ObjectId(id) },
        { $pull: { likes: visitorId } }
      );
    } else {
      return await CommunityModel.collection().updateOne(
        { _id: new ObjectId(id) },
        { $addToSet: { likes: visitorId } }
      );
    }
  },

  delete: async (id, visitorId) => {
    if (!ObjectId.isValid(id)) return null;
    
    const post = await CommunityModel.collection().findOne({ _id: new ObjectId(id) });
    if (!post) return null;

    if (post.visitorId !== visitorId) {
      throw new Error('Unauthorized: You can only delete your own posts');
    }

    const likesCount = post.likes ? post.likes.length : 0;
    const viewsCount = post.views ? post.views.length : 0;
    const hasInteractions = likesCount > 0 || viewsCount > 1;

    if (post.imageUrl) {
      const cloudinary = require('cloudinary').v2;
      const publicIdMatch = post.imageUrl.match(/nano-banana\/([^/]+)\/image_\d+/);
      if (publicIdMatch && publicIdMatch[0]) {
        const publicId = publicIdMatch[0];
        try {
          await cloudinary.uploader.destroy(publicId);
        } catch (error) {
          console.error(`Failed to delete Cloudinary image ${publicId}:`, error);
        }
      }
    }

    const result = await CommunityModel.collection().deleteOne({ _id: new ObjectId(id) });

    return {
      deletedCount: result.deletedCount,
      hadInteractions: hasInteractions,
      likesCount,
      viewsCount
    };
  },

  deleteByChatId: async (chatId, visitorId) => {
    if (!ObjectId.isValid(chatId)) {
      return { deletedCount: 0 };
    }

    const posts = await CommunityModel.collection()
      .find({ 
        chatId: new ObjectId(chatId),
        visitorId: visitorId
      })
      .toArray();

    const cloudinary = require('cloudinary').v2;
    for (const post of posts) {
      if (post.imageUrl) {
        const publicIdMatch = post.imageUrl.match(/\/upload(?:\/v\d+)?\/(.+?)(?:\.[^.]+)?$/);
        if (publicIdMatch && publicIdMatch[1]) {
          const publicId = publicIdMatch[1];
          try {
            await cloudinary.uploader.destroy(publicId);
            console.log('커뮤니티 Cloudinary 이미지 삭제 성공:', publicId);
          } catch (error) {
            console.error('커뮤니티 Cloudinary 이미지 삭제 실패:', publicId, error);
          }
        }
      }
    }

    const result = await CommunityModel.collection().deleteMany({
      chatId: new ObjectId(chatId),
      visitorId: visitorId
    });

    return result;
  }
};

module.exports = CommunityModel;
