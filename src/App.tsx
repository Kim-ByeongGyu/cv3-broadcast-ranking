import './App.css'
import { BroadcastTable } from './components/BroadcastTable'
import { broadcastData } from './data'

export function App() {
  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow">라방바 데이터랩</p>
        <h1>라방 방송 순위</h1>
        <p className="description">수집 시점 기준 상위 10개 방송입니다.</p>
      </header>

      <BroadcastTable broadcasts={broadcastData.live} />
    </main>
  )
}
