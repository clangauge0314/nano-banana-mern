import type { ModelType, Resolution } from '../../../constants/ResolutionMap'

interface ModelSelectorProps {
  model: ModelType
  resolution: Resolution
  onModelChange: (model: ModelType) => void
  onResolutionChange: (resolution: Resolution) => void
}

export default function ModelSelector({
  model,
  resolution,
  onModelChange,
  onResolutionChange,
}: ModelSelectorProps) {
  return (
    <div>
      <label className="block text-sm text-gray-300 mb-2">Model</label>
      <select
        value={model}
        onChange={(e) => onModelChange(e.target.value as ModelType)}
        className="w-full px-3 py-2 bg-gray-900 text-white border border-gray-800 rounded-lg focus:outline-none focus:border-white transition-colors"
      >
        <option value="gemini-2.5-flash-image">A. Nano Banana (gemini-2.5-flash-image)</option>
        <option value="gemini-3-pro-image-preview">B. Nano Banana Pro (gemini-3-pro-image-preview)</option>
      </select>

      {model === 'gemini-2.5-flash-image' && (
        <div className="mt-2 p-3 bg-gray-900 border border-gray-800 rounded-lg">
          <p className="text-xs text-gray-400 mb-2">
            <span className="text-white font-medium">Gemini 2.5 Flash Image (Nano Banana)</span>
          </p>
          <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
            <li>속도와 효율성에 최적화된 모델</li>
            <li>해상도: 1024px (1K) 고정</li>
            <li>참조 이미지: 최대 3개</li>
            <li>비용: 이미지당 1,290 토큰</li>
            <li>인터리브 방식 지원 (텍스트+이미지 혼합 출력)</li>
          </ul>
        </div>
      )}

      {model === 'gemini-3-pro-image-preview' && (
        <div className="mt-2 p-3 bg-gray-900 border border-gray-800 rounded-lg">
          <p className="text-xs text-gray-400 mb-2">
            <span className="text-white font-medium">Gemini 3 Pro Image Preview (Nano Banana Pro)</span>
          </p>
          <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside mb-3">
            <li>전문적인 에셋 제작과 복잡한 지시 처리용</li>
            <li>참조 이미지: 최대 14개 (고충실도 사물 6개, 인물 5개)</li>
            <li>구글 검색 도구 지원 (실시간 데이터 기반 생성)</li>
            <li>Thinking Mode 기본 활성화</li>
            <li>고급 텍스트 렌더링 지원</li>
          </ul>
          <div>
            <label className="block text-xs text-gray-300 mb-2">Resolution</label>
            <div className="flex space-x-2">
              {(['1K', '2K', '4K'] as const).map((res) => (
                <button
                  key={res}
                  onClick={() => onResolutionChange(res)}
                  className={`flex-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
                    resolution === res
                      ? 'bg-white text-black'
                      : 'bg-gray-800 text-white border border-gray-700 hover:border-gray-600'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

