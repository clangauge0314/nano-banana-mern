interface QualityControlSectionProps {
  seed: number | null
  onSeedChange: (value: number | null) => void
}

export default function QualityControlSection({
  seed,
  onSeedChange,
}: QualityControlSectionProps) {
  return (
    <div className="pt-4 border-t border-gray-900">
      <h4 className="text-white font-medium mb-4">품질 및 디테일 제어 (Quality Control)</h4>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-300 mb-2">Seed</label>
          <div className="flex space-x-2">
            <input
              type="number"
              value={seed || ''}
              onChange={(e) => onSeedChange(e.target.value ? parseInt(e.target.value) : null)}
              placeholder="랜덤"
              className="flex-1 min-w-0 px-3 py-2 bg-gray-900 text-white border border-gray-800 rounded-lg focus:outline-none focus:border-white transition-colors"
            />
            <button
              onClick={() => onSeedChange(Math.floor(Math.random() * 4294967295))}
              className="px-4 py-2 bg-gray-800 text-white border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors text-sm flex-shrink-0"
            >
              랜덤
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">같은 시드값으로 동일한 이미지 재생성 가능</p>
        </div>
      </div>
    </div>
  )
}

