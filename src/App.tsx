import { useCallback, useEffect, useState } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { BottomNav } from './components/BottomNav'
import { KanaPage } from './pages/KanaPage'
import { WritingPage } from './pages/WritingPage'
import { PracticePage } from './pages/PracticePage'
import { ReadingPage } from './pages/ReadingPage'
import { ProgressPage } from './pages/ProgressPage'
import { applyAnswer, loadStats, saveStats, type StatsMap } from './lib/progress'
import { parseLocation, pathFor, type Route } from './routes'

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseLocation())
  const [stats, setStats] = useState<StatsMap>(() => loadStats())
  const [writingTarget, setWritingTarget] = useState<string | null>(null)
  const [practicePlaying, setPracticePlaying] = useState(false)

  useEffect(() => {
    const onPop = () => setRoute(parseLocation())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // À chaque changement d'onglet, on revient en haut de page
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])

  useEffect(() => {
    saveStats(stats)
  }, [stats])

  const navigate = useCallback((next: Route) => {
    const target = pathFor(next)
    if (window.location.pathname !== target) {
      window.history.pushState(null, '', target)
    }
    setRoute(next)
  }, [])

  const go = useCallback(
    (next: Route) => {
      if (next !== 'writing') setWritingTarget(null)
      navigate(next)
    },
    [navigate],
  )

  const openWriting = useCallback(
    (kana: string) => {
      setWritingTarget(kana)
      navigate('writing')
    },
    [navigate],
  )

  const recordAnswer = useCallback((itemId: string, correct: boolean) => {
    setStats((prev) => applyAnswer(prev, itemId, correct))
  }, [])

  const resetStats = useCallback(() => {
    setStats({})
  }, [])

  return (
    <div className="flex min-h-screen flex-col pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:pb-0">
      <Header route={route} onNavigate={go} />

      <main className="flex-1">
        {route === 'kana' && <KanaPage stats={stats} onPractice={openWriting} onGoPractice={() => go('practice')} />}
        {route === 'writing' && <WritingPage target={writingTarget} />}
        {route === 'practice' && <PracticePage onStats={recordAnswer} onPlayingChange={setPracticePlaying} />}
        {route === 'reading' && <ReadingPage />}
        {route === 'progress' && <ProgressPage stats={stats} onReset={resetStats} onGoPractice={() => go('practice')} />}
      </main>

      <Footer />
      {!(route === 'practice' && practicePlaying) && <BottomNav route={route} onNavigate={go} />}
    </div>
  )
}
