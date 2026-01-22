import { Settings, RotateCcw } from 'lucide-react'
import { useUserStore } from '../../stores/userStore'
import type { ModelType, Resolution } from '../../constants/ResolutionMap'
import OptionsTab from './RightPanel/OptionsTab'

export interface GenerationOptions {
  negativePrompt: string
  model: ModelType
  aspectRatio: string
  resolution: Resolution
  seed: number | null
  promptEnhancement: boolean
  stylePreset: string
}

interface RightPanelProps {
  options: GenerationOptions
  onOptionsChange: (options: GenerationOptions) => void
  onReset: () => void
  disabled?: boolean
  onDisabledClick?: () => void
}

const defaultOptions: GenerationOptions = {
  negativePrompt: 'low quality, blurry, extra fingers',
  model: 'gemini-2.5-flash-image',
  aspectRatio: '16:9',
  resolution: '1K',
  seed: null,
  promptEnhancement: true,
  stylePreset: 'cinematic',
}

export default function RightPanel({ options, onOptionsChange, onReset, disabled, onDisabledClick }: RightPanelProps) {
  const { user } = useUserStore()
  const currentTokens = user?.tokens ?? 0

  return (
    <div className="w-full md:w-80 flex-shrink-0 bg-black border-l border-gray-900 flex flex-col h-full relative">
      <div className="p-3 md:p-4 border-b border-gray-900 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Settings className="w-4 h-4 text-white" />
          <span className="text-white font-medium text-sm md:text-base">옵션</span>
          </div>
        <button
          onClick={onReset}
          className="p-2 text-gray-400 hover:text-white transition-colors"
          title="옵션 초기화"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 md:p-4 pb-20 md:pb-4">
        <OptionsTab
          negativePrompt={options.negativePrompt}
          model={options.model}
          aspectRatio={options.aspectRatio}
          resolution={options.resolution}
          seed={options.seed}
          promptEnhancement={options.promptEnhancement}
          stylePreset={options.stylePreset}
          currentTokens={currentTokens}
          onNegativePromptChange={(value) => onOptionsChange({ ...options, negativePrompt: value })}
          onModelChange={(value) => onOptionsChange({ ...options, model: value })}
          onAspectRatioChange={(value) => onOptionsChange({ ...options, aspectRatio: value })}
          onResolutionChange={(value) => onOptionsChange({ ...options, resolution: value })}
          onSeedChange={(value) => onOptionsChange({ ...options, seed: value })}
          onPromptEnhancementChange={(value) => onOptionsChange({ ...options, promptEnhancement: value })}
          onStylePresetChange={(value) => onOptionsChange({ ...options, stylePreset: value })}
                  />
                </div>
      {disabled && (
        <div
          className="absolute inset-0 bg-black/50 z-10 cursor-not-allowed"
          onClick={onDisabledClick}
        />
      )}
    </div>
  )
}

export { defaultOptions }
