export const RESOLUTION_MAP = {
  'gemini-2.5-flash-image': {
    '1:1': { width: 1024, height: 1024, tokens: 1290 },
    '2:3': { width: 832, height: 1248, tokens: 1290 },
    '3:2': { width: 1248, height: 832, tokens: 1290 },
    '3:4': { width: 864, height: 1184, tokens: 1290 },
    '4:3': { width: 1184, height: 864, tokens: 1290 },
    '4:5': { width: 896, height: 1152, tokens: 1290 },
    '5:4': { width: 1152, height: 896, tokens: 1290 },
    '9:16': { width: 768, height: 1344, tokens: 1290 },
    '16:9': { width: 1344, height: 768, tokens: 1290 },
    '21:9': { width: 1536, height: 672, tokens: 1290 },
  },
  'gemini-3-pro-image-preview': {
    '1:1': { 
      '1K': { width: 1024, height: 1024, tokens: 1120 },
      '2K': { width: 2048, height: 2048, tokens: 1120 },
      '4K': { width: 4096, height: 4096, tokens: 2000 },
    },
    '2:3': { 
      '1K': { width: 848, height: 1264, tokens: 1120 },
      '2K': { width: 1696, height: 2528, tokens: 1120 },
      '4K': { width: 3392, height: 5056, tokens: 2000 },
    },
    '3:2': { 
      '1K': { width: 1264, height: 848, tokens: 1120 },
      '2K': { width: 2528, height: 1696, tokens: 1120 },
      '4K': { width: 5056, height: 3392, tokens: 2000 },
    },
    '3:4': { 
      '1K': { width: 896, height: 1200, tokens: 1120 },
      '2K': { width: 1792, height: 2400, tokens: 1120 },
      '4K': { width: 3584, height: 4800, tokens: 2000 },
    },
    '4:3': { 
      '1K': { width: 1200, height: 896, tokens: 1120 },
      '2K': { width: 2400, height: 1792, tokens: 1120 },
      '4K': { width: 4800, height: 3584, tokens: 2000 },
    },
    '4:5': { 
      '1K': { width: 928, height: 1152, tokens: 1120 },
      '2K': { width: 1856, height: 2304, tokens: 1120 },
      '4K': { width: 3712, height: 4608, tokens: 2000 },
    },
    '5:4': { 
      '1K': { width: 1152, height: 928, tokens: 1120 },
      '2K': { width: 2304, height: 1856, tokens: 1120 },
      '4K': { width: 4608, height: 3712, tokens: 2000 },
    },
    '9:16': { 
      '1K': { width: 768, height: 1376, tokens: 1120 },
      '2K': { width: 1536, height: 2752, tokens: 1120 },
      '4K': { width: 3072, height: 5504, tokens: 2000 },
    },
    '16:9': { 
      '1K': { width: 1376, height: 768, tokens: 1120 },
      '2K': { width: 2752, height: 1536, tokens: 1120 },
      '4K': { width: 5504, height: 3072, tokens: 2000 },
    },
    '21:9': { 
      '1K': { width: 1584, height: 672, tokens: 1120 },
      '2K': { width: 3168, height: 1344, tokens: 1120 },
      '4K': { width: 6336, height: 2688, tokens: 2000 },
    },
  },
} as const

export type ModelType = keyof typeof RESOLUTION_MAP
export type AspectRatio = keyof typeof RESOLUTION_MAP['gemini-2.5-flash-image'] | keyof typeof RESOLUTION_MAP['gemini-3-pro-image-preview']
export type Resolution = '1K' | '2K' | '4K'

export const getExpectedTokens = (
  model: ModelType,
  aspectRatio: string,
  resolution?: Resolution
): number => {
  if (model === 'gemini-2.5-flash-image') {
    return RESOLUTION_MAP[model][aspectRatio as keyof typeof RESOLUTION_MAP['gemini-2.5-flash-image']].tokens
  } else {
    const resData = RESOLUTION_MAP[model][aspectRatio as keyof typeof RESOLUTION_MAP['gemini-3-pro-image-preview']]
    return resData[resolution || '1K'].tokens
  }
}

export const getResolutionInfo = (
  model: ModelType,
  aspectRatio: string,
  resolution?: Resolution
): string => {
  if (model === 'gemini-2.5-flash-image') {
    const res = RESOLUTION_MAP[model][aspectRatio as keyof typeof RESOLUTION_MAP['gemini-2.5-flash-image']]
    return `${res.width}x${res.height}`
  } else {
    const resData = RESOLUTION_MAP[model][aspectRatio as keyof typeof RESOLUTION_MAP['gemini-3-pro-image-preview']]
    const res = resData[resolution || '1K']
    return `${res.width}x${res.height}`
  }
}
