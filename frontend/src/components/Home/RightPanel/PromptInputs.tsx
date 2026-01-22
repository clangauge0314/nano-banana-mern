interface PromptInputsProps {
  prompt: string
  negativePrompt: string
  onPromptChange: (value: string) => void
  onNegativePromptChange: (value: string) => void
}

export default function PromptInputs({
  prompt,
  negativePrompt,
  onPromptChange,
  onNegativePromptChange,
}: PromptInputsProps) {
  return (
    <>
      <div>
        <label className="block text-sm text-gray-300 mb-2">Prompt</label>
        <textarea
          value={prompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder="생성하고 싶은 이미지의 상세 묘사"
          className="w-full px-3 py-2 bg-gray-900 text-white border border-gray-800 rounded-lg resize-none focus:outline-none focus:border-white transition-colors"
          rows={3}
        />
      </div>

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
    </>
  )
}

