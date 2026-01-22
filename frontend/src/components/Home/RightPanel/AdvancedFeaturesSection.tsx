import type { ModelType } from '../../../constants/ResolutionMap'

interface AdvancedFeaturesSectionProps {
  model: ModelType
  promptEnhancement: boolean
  stylePreset: string
  onPromptEnhancementChange: (value: boolean) => void
  onStylePresetChange: (value: string) => void
}

export default function AdvancedFeaturesSection({
  model,
  promptEnhancement,
  stylePreset,
  onPromptEnhancementChange,
  onStylePresetChange,
}: AdvancedFeaturesSectionProps) {
  if (model !== 'gemini-3-pro-image-preview') {
    return null
  }

  return (
    <div className="pt-4 border-t border-gray-900">
      <h4 className="text-white font-medium mb-4">나노바나나 Pro 특화 기능 (Advanced)</h4>
      
      <div className="space-y-4">
        <label className="flex items-center space-x-2 text-gray-300 cursor-pointer">
          <input
            type="checkbox"
            checked={promptEnhancement}
            onChange={(e) => onPromptEnhancementChange(e.target.checked)}
            className="w-4 h-4 bg-gray-800 border-gray-700 rounded"
          />
          <span className="text-sm">Prompt Enhancement</span>
        </label>
        <p className="text-xs text-gray-500 ml-6">짧은 프롬프트를 고품질 프롬프트로 자동 확장</p>

        <div>
          <label className="block text-sm text-gray-300 mb-2">Style Preset</label>
          <select
            value={stylePreset}
            onChange={(e) => onStylePresetChange(e.target.value)}
            className="w-full px-3 py-2 bg-gray-900 text-white border border-gray-800 rounded-lg focus:outline-none focus:border-white transition-colors"
          >
            <option value="cinematic">Cinematic</option>
            <option value="anime">Anime</option>
            <option value="photographic">Photographic</option>
            <option value="digital-art">Digital Art</option>
            <option value="3d-model">3D Model</option>
          </select>
        </div>
      </div>
    </div>
  )
}

