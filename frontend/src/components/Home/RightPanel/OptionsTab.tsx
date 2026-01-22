import { Image as ImageIcon } from 'lucide-react'
import type { ModelType, Resolution } from '../../../constants/ResolutionMap'
import ModelSelector from './ModelSelector'
import AspectRatioSelector from './AspectRatioSelector'
import QualityControlSection from './QualityControlSection'
import AdvancedFeaturesSection from './AdvancedFeaturesSection'

interface OptionsTabProps {
  negativePrompt: string
  model: ModelType
  aspectRatio: string
  resolution: Resolution
  seed: number | null
  promptEnhancement: boolean
  stylePreset: string
  currentTokens: number
  onNegativePromptChange: (value: string) => void
  onModelChange: (model: ModelType) => void
  onAspectRatioChange: (ratio: string) => void
  onResolutionChange: (resolution: Resolution) => void
  onSeedChange: (value: number | null) => void
  onPromptEnhancementChange: (value: boolean) => void
  onStylePresetChange: (value: string) => void
}

export default function OptionsTab({
  negativePrompt,
  model,
  aspectRatio,
  resolution,
  seed,
  promptEnhancement,
  stylePreset,
  currentTokens,
  onNegativePromptChange,
  onModelChange,
  onAspectRatioChange,
  onResolutionChange,
  onSeedChange,
  onPromptEnhancementChange,
  onStylePresetChange,
}: OptionsTabProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-white font-semibold mb-4 flex items-center space-x-2">
          <ImageIcon className="w-4 h-4" />
          <span>기본 생성 옵션 (Essentials)</span>
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-2">Negative Prompt</label>
            <textarea
              value={negativePrompt}
              onChange={(e) => onNegativePromptChange(e.target.value)}
              placeholder="이미지에서 제외하고 싶은 요소"
              className="w-full px-3 py-2 bg-gray-900 text-white border border-gray-800 rounded-lg resize-none focus:outline-none focus:border-white transition-colors"
              rows={2}
            />
          </div>

          <ModelSelector
            model={model}
            resolution={resolution}
            onModelChange={onModelChange}
            onResolutionChange={onResolutionChange}
          />

          <AspectRatioSelector
            model={model}
            aspectRatio={aspectRatio}
            resolution={resolution}
            currentTokens={currentTokens}
            onAspectRatioChange={onAspectRatioChange}
          />
        </div>
      </div>

      <QualityControlSection
        seed={seed}
        onSeedChange={onSeedChange}
      />

      <AdvancedFeaturesSection
        model={model}
        promptEnhancement={promptEnhancement}
        stylePreset={stylePreset}
        onPromptEnhancementChange={onPromptEnhancementChange}
        onStylePresetChange={onStylePresetChange}
      />
    </div>
  )
}

