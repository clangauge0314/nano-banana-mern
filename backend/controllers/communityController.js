const CommunityModel = require('../models/Community');
const UserModel = require('../models/User');

const getPosts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;
    const searchQuery = req.query.search || '';
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = parseInt(req.query.sortOrder) || -1;

    const posts = await CommunityModel.findAll(limit, skip, sortBy, sortOrder, searchQuery);
    const total = await CommunityModel.count(searchQuery);

    const visitorId = req.headers['x-visitor-id'] || req.query.visitorId;

    const processedPosts = posts.map(post => ({
      ...post,
      likes: post.likes ? post.likes.length : 0,
      views: post.views ? post.views.length : 0,
      isLiked: visitorId && post.likes ? post.likes.includes(visitorId) : false
    }));

    res.json({
      success: true,
      posts: processedPosts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch community posts' });
  }
};

const createPost = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const user = req.user;
    const nickname = user.nickname && user.nickname.trim() ? user.nickname : 'Unknown';

    const { imageUrl, prompt, model, tokensUsed, generationOptions, isRemix, originalImageUrl, originalPrompt, inputImageUrl, chatId, messageId } = req.body;

    const post = await CommunityModel.create({
      visitorId,
      nickname,
      imageUrl,
      prompt,
      model,
      tokensUsed,
      generationOptions,
      isRemix,
      originalImageUrl,
      originalPrompt,
      inputImageUrl,
      chatId,
      messageId
    });

    res.status(201).json({ success: true, post });
  } catch (error) {
    console.error('Upload to community failed:', error);
    res.status(500).json({ error: 'Failed to upload to community' });
  }
};

const incrementView = async (req, res) => {
    try {
        const visitorId = req.headers['x-visitor-id'] || req.body.visitorId;
        if (!visitorId) {
            return res.status(400).json({ error: 'Visitor ID is required' });
        }
        await CommunityModel.incrementViews(req.params.id, visitorId);
        
        const updatedPost = await CommunityModel.findById(req.params.id);
        if (!updatedPost) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        res.json({
            success: true,
            post: {
                ...updatedPost,
                likes: updatedPost.likes ? updatedPost.likes.length : 0,
                views: updatedPost.views ? updatedPost.views.length : 0,
                isLiked: updatedPost.likes ? updatedPost.likes.includes(visitorId) : false
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to increment view' });
    }
};

const toggleLike = async (req, res) => {
    try {
        const visitorId = req.headers['x-visitor-id'] || req.body.visitorId;
        if (!visitorId) {
            return res.status(400).json({ error: 'Visitor ID is required' });
        }
        await CommunityModel.toggleLike(req.params.id, visitorId);
        
        const updatedPost = await CommunityModel.findById(req.params.id);
        if (!updatedPost) {
            return res.status(404).json({ error: 'Post not found' });
        }
        
        res.json({
            success: true,
            post: {
                ...updatedPost,
                likes: updatedPost.likes ? updatedPost.likes.length : 0,
                views: updatedPost.views ? updatedPost.views.length : 0,
                isLiked: updatedPost.likes ? updatedPost.likes.includes(visitorId) : false
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to toggle like' });
    }
};

const deletePost = async (req, res) => {
    try {
        const visitorId = req.headers['x-visitor-id'] || req.body.visitorId;
        if (!visitorId) {
            return res.status(400).json({ error: 'Visitor ID is required' });
        }

        const result = await CommunityModel.delete(req.params.id, visitorId);
        
        if (!result || result.deletedCount === 0) {
            return res.status(404).json({ error: 'Post not found' });
        }

        res.json({ 
            success: true, 
            message: 'Post deleted successfully',
            hadInteractions: result.hadInteractions || false,
            likesCount: result.likesCount || 0,
            viewsCount: result.viewsCount || 0
        });
    } catch (error) {
        if (error.message === 'Unauthorized: You can only delete your own posts') {
            return res.status(403).json({ error: 'You can only delete your own posts' });
        }
        console.error('Delete post failed:', error);
        res.status(500).json({ error: 'Failed to delete post' });
    }
};

module.exports = {
  getPosts,
  createPost,
  incrementView,
  toggleLike,
  deletePost
};

