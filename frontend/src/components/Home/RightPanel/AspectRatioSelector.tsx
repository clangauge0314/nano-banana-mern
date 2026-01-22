import { getExpectedTokens, getResolutionInfo } from '../../../constants/ResolutionMap'
import type { ModelType, Resolution } from '../../../constants/ResolutionMap'

interface AspectRatioSelectorProps {
  model: ModelType
  aspectRatio: string
  resolution: Resolution
  currentTokens: number
  onAspectRatioChange: (ratio: string) => void
}

const ASPECT_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9']

export default function AspectRatioSelector({
  model,
  aspectRatio,
  resolution,
  currentTokens,
  onAspectRatioChange,
}: AspectRatioSelectorProps) {
  const expectedTokens = getExpectedTokens(model, aspectRatio, model === 'gemini-3-pro-image-preview' ? resolution : undefined)
  const resolutionInfo = getResolutionInfo(model, aspectRatio, model === 'gemini-3-pro-image-preview' ? resolution : undefined)
  const remainingAfterUse = currentTokens - expectedTokens

  return (
    <div>
      <label className="block text-sm text-gray-300 mb-2">Aspect Ratio</label>
      <div className="grid grid-cols-2 gap-2 mb-3">
        {ASPECT_RATIOS.map((ratio) => (
          <button
            key={ratio}
            onClick={() => onAspectRatioChange(ratio)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              aspectRatio === ratio
                ? 'bg-white text-black'
                : 'bg-gray-900 text-white border border-gray-800 hover:border-gray-700'
            }`}
          >
            {ratio}
          </button>
        ))}
      </div>
      
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400">해상도</span>
          <span className="text-white font-medium">{resolutionInfo}</span>
        </div>
        <div className="flex items-center justify-between text-xs border-t border-gray-800 pt-2">
          <span className="text-gray-400">예상 사용 토큰</span>
          <span className="text-white font-medium">{expectedTokens.toLocaleString()}</span>
        </div>
        <div className="flex items-center justify-between text-xs border-t border-gray-800 pt-2">
          <span className="text-gray-400">현재 보유 토큰</span>
          <span className={`font-medium ${currentTokens >= expectedTokens ? 'text-green-400' : 'text-red-400'}`}>
            {currentTokens.toLocaleString()}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs border-t border-gray-800 pt-2">
          <span className="text-gray-400">사용 후 잔여</span>
          <span className={`font-medium ${remainingAfterUse >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {remainingAfterUse.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  )
}

