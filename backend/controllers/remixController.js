const { GoogleGenAI } = require('@google/genai');
const cloudinary = require('cloudinary').v2;
const UserModel = require('../models/User');
const TokenModel = require('../models/Token');
const MessageModel = require('../models/Message');
const { calculateTokens, convertToGenAIConfig, buildPrompt } = require('../utils/imageUtils');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const remixImage = async (req, res) => {
  try {
    const visitorId = req.visitorId;

    const {
      model,
      prompt,
      negativePrompt,
      config,
      inputImage,
      chatId,
    } = req.body;

    if (!model || !prompt) {
      return res.status(400).json({ error: 'model과 prompt가 필요합니다.' });
    }

    if (!inputImage) {
      return res.status(400).json({ error: 'inputImage가 필요합니다.' });
    }

    if (!chatId) {
      return res.status(400).json({ error: 'chatId가 필요합니다.' });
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

    let contents = [];
    
    if (chatId) {
      const previousMessages = await MessageModel.findByChatId(chatId);
      const recentMessages = previousMessages.slice(-10);
      
      for (const msg of recentMessages) {
        if (msg.role === 'user') {
          const userParts = [{ text: msg.content || '' }];
          contents.push({ role: 'user', parts: userParts });
        } else if (msg.role === 'assistant') {
          contents.push({ role: 'model', parts: [{ text: msg.content || 'Image generated' }] });
        }
      }
    }

    const currentParts = [{ text: fullPrompt }];
    let inputImageUrl = null;

    if (inputImage) {
      let base64Data = inputImage;
      if (inputImage.startsWith('data:image')) {
        base64Data = inputImage.split(',')[1];
      }
      
      if (!base64Data || base64Data.length < 100) {
        console.error('유효하지 않은 Base64 이미지 데이터:', {
          inputImageLength: inputImage?.length || 0,
          base64DataLength: base64Data?.length || 0,
          startsWithDataUrl: inputImage?.startsWith('data:image') || false
        });
        return res.status(400).json({ error: '유효하지 않은 이미지 데이터입니다.' });
      }
      
      currentParts.push({
        inlineData: {
          mimeType: 'image/png',
          data: base64Data,
        },
      });

      try {
        const inputImageId = `nano-banana/${visitorId}/input_${Date.now()}`;
        const uploadInput = await cloudinary.uploader.upload(
          `data:image/png;base64,${base64Data}`,
          {
            public_id: inputImageId,
            resource_type: 'image',
            folder: 'nano-banana',
            timeout: 60000,
          }
        );
        inputImageUrl = uploadInput.secure_url;
      } catch (e) {
        console.error('Input image upload failed:', e);
      }
    }
    
    contents.push({ role: 'user', parts: currentParts });

    const requestPayload = {
      model: model,
      contents: contents,
      config: genAIConfig,
    };

    const ai = new GoogleGenAI({ apiKey });

    let response;
    try {
      response = await ai.models.generateContent(requestPayload);
    } catch (apiError) {
      console.error('Google GenAI Remix API 오류:', apiError);
      throw new Error(`이미지 리믹스 API 호출 실패: ${apiError.message}`);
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
      const candidate = response.candidates[0];
      
      if (candidate.safetyRatings && candidate.safetyRatings.length > 0) {
        const blocked = candidate.safetyRatings.some(r => r.blocked);
        if (blocked) {
          console.error('콘텐츠가 안전 필터에 의해 차단되었습니다:', candidate.safetyRatings);
          return res.status(400).json({ 
            error: '이미지 리믹스에 실패했습니다.',
            details: '콘텐츠가 안전 정책에 의해 차단되었습니다.',
            safetyRatings: candidate.safetyRatings
          });
        }
      }
      
      if (!candidate.content) {
        console.error('Candidate content가 null입니다. 전체 candidate:', JSON.stringify(candidate, null, 2));
        return res.status(500).json({ 
          error: '이미지 리믹스에 실패했습니다.',
          details: 'API 응답에 content가 없습니다.',
          finishReason: candidate.finishReason,
          safetyRatings: candidate.safetyRatings
        });
      }
      
      const parts = candidate.content.parts || [];
      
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
    }

    if (!imageData) {
      console.error('이미지 데이터를 찾을 수 없습니다. 응답 구조:', {
        hasCandidates: !!response.candidates,
        candidatesCount: response.candidates?.length || 0,
        firstCandidate: response.candidates?.[0] ? {
          hasContent: !!response.candidates[0].content,
          finishReason: response.candidates[0].finishReason,
          safetyRatings: response.candidates[0].safetyRatings
        } : 'null',
        textResponse: textResponse.substring(0, 200)
      });
      return res.status(500).json({ 
        error: '이미지 리믹스에 실패했습니다.',
        details: textResponse || '응답에 이미지 데이터가 없습니다.',
        finishReason: response.candidates?.[0]?.finishReason,
        hasContent: !!response.candidates?.[0]?.content
      });
    }

    const timestamp = Date.now();
    const publicId = `nano-banana/${visitorId}/image_${timestamp}`;
    
    let uploadResult;
    try {
      uploadResult = await cloudinary.uploader.upload(
        `data:${imageMimeType};base64,${imageData}`,
        {
          public_id: publicId,
          resource_type: 'image',
          folder: 'nano-banana',
          timeout: 120000,
        }
      );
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
        isRemix: true,
        inputImageUrl: inputImageUrl,
      },
    });
  } catch (error) {
    console.error('이미지 리믹스 오류:', error);
    res.status(500).json({ 
      error: '이미지 리믹스 중 오류가 발생했습니다.',
      message: error.message 
    });
  }
};

module.exports = {
  remixImage
};

