import { BROADCAST_TYPES, BROADCAST_TYPE_META } from '../constants/broadcastTypes'
import type { BroadcastType } from '../types/broadcast'

interface TypeToggleProps {
  selectedType: BroadcastType
  onChange: (type: BroadcastType) => void
}

export function TypeToggle({ selectedType, onChange }: TypeToggleProps) {
  return (
    <div className="type-toggle" role="group" aria-label="방송 유형">
      {BROADCAST_TYPES.map((type) => (
        <button
          className="type-toggle-button"
          type="button"
          aria-pressed={selectedType === type}
          key={type}
          onClick={() => onChange(type)}
        >
          {BROADCAST_TYPE_META[type].label}
        </button>
      ))}
    </div>
  )
}
