const calculateTokens = (model, resolution, aspectRatio) => {
  if (model === 'gemini-2.5-flash-image') {
    return 1290;
  }
  
  if (model === 'gemini-3-pro-image-preview') {
    if (resolution === '4K') {
      return 2000;
    }
    return 1120;
  }
  
  return 0;
};

const convertToGenAIConfig = (requestBody) => {
  const config = {
    responseModalities: ['IMAGE'],
  };

  if (requestBody.model === 'gemini-3-pro-image-preview') {
    config.responseModalities = ['TEXT', 'IMAGE'];
    config.tools = [{ google_search: {} }];
    
    if (requestBody.config?.promptEnhancement) {
      config.enablePromptEnhancement = true;
    }
    
    if (requestBody.config?.stylePreset) {
      config.stylePreset = requestBody.config.stylePreset;
    }
  }

  const imageConfig = {};
  let hasImageConfig = false;

  if (requestBody.config?.aspectRatio) {
    imageConfig.aspectRatio = requestBody.config.aspectRatio;
    hasImageConfig = true;
  }

  if (requestBody.config?.seed !== null && requestBody.config?.seed !== undefined) {
    imageConfig.seed = requestBody.config.seed;
    hasImageConfig = true;
  }

  if (requestBody.config?.imageSize) {
    const imageSize = requestBody.config.imageSize.toUpperCase();
    imageConfig.imageSize = imageSize;
    hasImageConfig = true;
  }

  if (hasImageConfig) {
    config.imageConfig = imageConfig;
  }

  return config;
};

const buildPrompt = (prompt, negativePrompt, config) => {
  let enhancedPrompt = prompt;

  if (config?.stylePreset === 'cinematic') {
    enhancedPrompt = `(Professional cinematic cinematography, high-quality, masterpiece) ${enhancedPrompt}`;
  }

  if (config?.promptEnhancement) {
    enhancedPrompt = `${enhancedPrompt}, highly detailed, 8k resolution`;
  }

  if (negativePrompt && negativePrompt.trim()) {
    enhancedPrompt = `${enhancedPrompt}\nAvoid the following: ${negativePrompt}`;
  }

  return enhancedPrompt;
};

module.exports = {
  calculateTokens,
  convertToGenAIConfig,
  buildPrompt
};

