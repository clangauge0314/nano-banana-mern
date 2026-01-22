const UserModel = require('../models/User');

const verifyToken = async (req, res, next) => {
  try {
    const visitorId = req.cookies?.visitorId;

    if (!visitorId) {
      return res.status(401).json({ 
        error: '인증이 필요합니다.',
        requiresAuth: true 
      });
    }

    const user = await UserModel.findByVisitorId(visitorId);

    if (!user) {
      return res.status(401).json({ 
        error: '유효하지 않은 세션입니다.',
        requiresAuth: true 
      });
    }

    req.user = user;
    req.visitorId = visitorId;
    next();
  } catch (error) {
    console.error('인증 오류:', error);
    return res.status(500).json({ 
      error: '인증 중 오류가 발생했습니다.' 
    });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const visitorId = req.cookies?.visitorId;

    if (visitorId) {
      const user = await UserModel.findByVisitorId(visitorId);
      if (user) {
        req.user = user;
        req.visitorId = visitorId;
      }
    }
    next();
  } catch (error) {
    next();
  }
};

module.exports = {
  verifyToken,
  optionalAuth
};
