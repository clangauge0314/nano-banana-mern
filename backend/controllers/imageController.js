const { GoogleGenAI } = require('@google/genai');
const cloudinary = require('cloudinary').v2;
const UserModel = require('../models/User');
const TokenModel = require('../models/Token');
const { calculateTokens, convertToGenAIConfig, buildPrompt } = require('../utils/imageUtils');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const generateImage = async (req, res) => {
  try {
    const visitorId = req.visitorId;
    
    if (!visitorId) {
      return res.status(400).json({ error: 'visitorId가 필요합니다.' });
    }

    const {
      model,
      prompt,
      negativePrompt,
      config,
    } = req.body;

    if (!model || !prompt) {
      return res.status(400).json({ error: 'model과 prompt가 필요합니다.' });
    }

    if (!['gemini-2.5-flash-image', 'gemini-3-pro-image-preview'].includes(model)) {
      return res.status(400).json({ error: '지원하지 않는 모델입니다.' });
    }

    const user = await UserModel.findByVisitorId(visitorId);
    if (!user) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다.' });
    }

    const tokensNeeded = calculateTokens(model, config?.imageSize || '1K', config?.aspectRatio || '16:9');
    
    if (user.tokens < tokensNeeded) {
      return res.status(400).json({ 
        error: '토큰이 부족합니다.', 
        required: tokensNeeded,
        available: user.tokens 
      });
    }

    const apiKey = process.env.GOOGLE_GENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Google GenAI API 키가 설정되지 않았습니다.' });
    }

    const genAIConfig = convertToGenAIConfig(req.body);
    const fullPrompt = buildPrompt(prompt, negativePrompt, config);

    const contents = [{ text: fullPrompt }];

    const requestPayload = {
      model: model,
      contents: contents,
      config: genAIConfig,
    };

    const ai = new GoogleGenAI({ apiKey });

    let response;
    try {
      console.log('Google GenAI API 호출 중...');
      response = await ai.models.generateContent(requestPayload);
      console.log('Google GenAI API 응답 수신 완료');
    } catch (apiError) {
      console.error('Google GenAI API 오류:', apiError);
      throw new Error(`이미지 생성 API 호출 실패: ${apiError.message}`);
    }

    const actualTokensUsed = response.usageMetadata?.totalTokenCount || tokensNeeded;

    if (user.tokens < actualTokensUsed) {
      return res.status(400).json({ 
        error: '실제 필요한 토큰이 부족합니다.', 
        required: actualTokensUsed,
        available: user.tokens 
      });
    }

    let imageData = null;
    let imageMimeType = 'image/png';
    let textResponse = '';

    let thoughtSignature = null;
    if (response.candidates && response.candidates.length > 0) {
      const parts = response.candidates[0].content?.parts || [];
      
      for (const part of parts) {
        if (part.text) {
          textResponse += part.text + '\n';
        } else if (part.inlineData) {
          imageData = part.inlineData.data;
          imageMimeType = part.inlineData.mimeType || 'image/png';
        } else if (part.thoughtSignature) {
          thoughtSignature = part.thoughtSignature;
        }
      }

      if (thoughtSignature) {
        console.log('Thought Signature:', JSON.stringify(thoughtSignature, null, 2));
      }
    }

    if (!imageData) {
      return res.status(500).json({ error: '이미지 생성에 실패했습니다.' });
    }

    const timestamp = Date.now();
    const publicId = `nano-banana/${visitorId}/image_${timestamp}`;
    
    let uploadResult;
    try {
      console.log('Cloudinary 업로드 시작 - Public ID:', publicId);
      uploadResult = await cloudinary.uploader.upload(
        `data:${imageMimeType};base64,${imageData}`,
        {
          public_id: publicId,
          resource_type: 'image',
          folder: 'nano-banana',
          timeout: 120000,
        }
      );
      console.log('Cloudinary 업로드 성공 - Image URL:', uploadResult.secure_url);
    } catch (uploadError) {
      console.error('Cloudinary 업로드 실패:', uploadError);
      return res.status(500).json({ 
        error: '이미지 업로드에 실패했습니다.',
        message: uploadError.message 
      });
    }

    const imageUrl = uploadResult.secure_url;

    await UserModel.decrementTokens(visitorId, actualTokensUsed);
    await TokenModel.create(visitorId, actualTokensUsed, null, {
      model,
      resolution: config?.imageSize,
      aspectRatio: config?.aspectRatio,
      actualTokensUsed,
      expectedTokens: tokensNeeded,
    });

    const updatedUser = await UserModel.findByVisitorId(visitorId);

    res.status(200).json({
      success: true,
      result: {
        imageUrl,
        tokensUsed: actualTokensUsed,
        remainingTokens: updatedUser.tokens,
        textResponse: textResponse.trim() || null,
      },
    });
  } catch (error) {
    console.error('이미지 생성 오류:', error);
    res.status(500).json({ 
      error: '이미지 생성 중 오류가 발생했습니다.',
      message: error.message 
    });
  }
};

module.exports = {
  generateImage
};

