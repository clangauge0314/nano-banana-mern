import type { ModelType, Resolution } from '../../../constants/ResolutionMap'

export interface GenerationOptions {
  prompt: string
  negativePrompt: string
  model: ModelType
  aspectRatio: string
  resolution: Resolution
  seed: number | null
  promptEnhancement: boolean
  stylePreset: string
}

export type SetGenerationOption = <K extends keyof GenerationOptions>(
  key: K,
  value: GenerationOptions[K]
) => void

