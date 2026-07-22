import { useState } from 'react'
import './App.css'
import { BroadcastTable } from './components/BroadcastTable'
import { TypeToggle } from './components/TypeToggle'
import { BROADCAST_TYPE_META } from './constants/broadcastTypes'
import { broadcastData } from './data'
import type { BroadcastType } from './types/broadcast'

function formatCollectedAt(value: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

export function App() {
  const [selectedType, setSelectedType] = useState<BroadcastType>('live')

  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow">라방바 데이터랩</p>
        <h1>방송 순위</h1>
        <p className="description">{BROADCAST_TYPE_META[selectedType].description}</p>
        <p className="snapshot-time">
          데이터 수집 시각:{' '}
          <time dateTime={broadcastData.metadata.collectedAt}>
            {formatCollectedAt(broadcastData.metadata.collectedAt)}
          </time>
        </p>
      </header>

      <TypeToggle selectedType={selectedType} onChange={setSelectedType} />
      <BroadcastTable type={selectedType} broadcasts={broadcastData[selectedType]} />
    </main>
  )
}
