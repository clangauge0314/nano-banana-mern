const UserModel = require('../models/User');

function normalizeNickname(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > 20) return trimmed.slice(0, 20);
  return trimmed;
}

const getUser = async (req, res) => {
  try {
    let visitorId = req.cookies?.visitorId || req.headers['x-visitor-id'] || req.query.visitorId;
    
    if (!visitorId) {
      return res.status(400).json({ error: 'visitorId가 필요합니다.' });
    }

    let user = await UserModel.findByVisitorId(visitorId);
    
    if (!user) {
      user = await UserModel.create(visitorId);
    } else {
      await UserModel.updateLastLogin(visitorId);
      user = await UserModel.findByVisitorId(visitorId);
    }

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 365 * 24 * 60 * 60 * 1000,
    };

    res.cookie('visitorId', visitorId, cookieOptions);
    
    res.json({ success: true, user });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const createUser = async (req, res) => {
  try {
    const { visitorId, nickname } = req.body;
    
    if (!visitorId) {
      return res.status(400).json({ error: 'visitorId가 필요합니다.' });
    }

    const existingUser = await UserModel.findByVisitorId(visitorId);
    
    if (existingUser) {
      return res.status(409).json({ error: '이미 존재하는 사용자입니다.' });
    }

    const user = await UserModel.create(visitorId, normalizeNickname(nickname));
    
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 365 * 24 * 60 * 60 * 1000,
    };
    res.cookie('visitorId', visitorId, cookieOptions);
    
    res.status(201).json({ success: true, user });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const updateNickname = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const nickname = normalizeNickname(req.body?.nickname);

    if (!nickname) {
      return res.status(400).json({ error: 'nickname이 필요합니다.' });
    }

    let user = await UserModel.findByVisitorId(visitorId);
    if (!user) {
      user = await UserModel.create(visitorId, nickname);
      return res.json({ success: true, user });
    }

    await UserModel.update(visitorId, { nickname });
    const updatedUser = await UserModel.findByVisitorId(visitorId);
    res.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const updateUser = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    const updateData = req.body;

    delete updateData.visitorId;
    delete updateData._id;
    delete updateData.createdAt;
    delete updateData.lastLoginAt;
    delete updateData.tokens;
    delete updateData.updatedAt;

    const result = await UserModel.update(visitorId, updateData);
    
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

const deleteUser = async (req, res) => {
  try {
    const visitorId = req.visitorId;

    const result = await UserModel.delete(visitorId);
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }

    res.clearCookie('visitorId');
    res.json({ success: true, message: '사용자가 삭제되었습니다.' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

const refreshToken = async (req, res) => {
  try {
    const visitorId = req.visitorId || req.cookies?.visitorId || req.headers['x-visitor-id'] || req.body.visitorId;
    
    if (!visitorId) {
      return res.status(400).json({ error: 'visitorId가 필요합니다.' });
    }

    const user = await UserModel.findByVisitorId(visitorId);
    if (!user) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 365 * 24 * 60 * 60 * 1000,
    };
    res.cookie('visitorId', visitorId, cookieOptions);
    
    res.json({ success: true, user });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
};

module.exports = {
  getUser,
  createUser,
  updateNickname,
  updateUser,
  deleteUser,
  refreshToken
};

