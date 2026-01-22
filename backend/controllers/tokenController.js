const UserModel = require('../models/User');
const TokenModel = require('../models/Token');

const useTokens = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const { tokensUsed, chatId, metadata } = req.body;

    if (!tokensUsed || tokensUsed <= 0) {
      return res.status(400).json({ error: '사용할 토큰 수가 필요합니다.' });
    }

    let user = await UserModel.findByVisitorId(visitorId);
    
    if (!user) {
      user = await UserModel.create(visitorId);
    }

    if (user.tokens < tokensUsed) {
      return res.status(403).json({ 
        error: '토큰이 부족합니다.',
        remaining: user.tokens,
        required: tokensUsed
      });
    }

    const result = await UserModel.decrementTokens(visitorId, tokensUsed);
    
    if (result.modifiedCount === 0) {
      return res.status(403).json({ 
        error: '토큰이 부족합니다.',
        remaining: user.tokens,
        required: tokensUsed
      });
    }

    await TokenModel.create(visitorId, tokensUsed, chatId || null, metadata || {});

    const updatedUser = await UserModel.findByVisitorId(visitorId);
    
    res.json({ 
      success: true, 
      user: updatedUser,
      remaining: updatedUser.tokens,
      tokensUsed
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const resetTokens = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const { tokens } = req.body;

    const newTokens = tokens || 15000;
    const result = await UserModel.resetTokens(visitorId, newTokens);
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }

    const updatedUser = await UserModel.findByVisitorId(visitorId);
    
    res.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const getTokens = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const user = await UserModel.findByVisitorId(visitorId);
    
    if (!user) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }

    res.json({ 
      success: true, 
      tokens: user.tokens || 0,
      visitorId: user.visitorId
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const getTokenHistory = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const limit = parseInt(req.query.limit) || 100;

    const history = await TokenModel.findByVisitorId(visitorId, limit);
    const totalUsed = await TokenModel.getTotalTokensUsed(visitorId);
    
    res.json({ 
      success: true, 
      history,
      totalUsed 
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

module.exports = {
  useTokens,
  resetTokens,
  getTokens,
  getTokenHistory
};

