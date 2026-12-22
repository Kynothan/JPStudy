import { useCallback, useEffect, useState } from 'react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { BottomNav } from './components/BottomNav'
import { KanaPage } from './pages/KanaPage'
import { WritingPage } from './pages/WritingPage'
import { QuizPage } from './pages/QuizPage'
import { ProgressPage } from './pages/ProgressPage'
import { applyAnswer, loadStats, saveStats, type StatsMap } from './lib/progress'
import { parseHash, type Route } from './routes'

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseHash())
  const [stats, setStats] = useState<StatsMap>(() => loadStats())
  const [writingTarget, setWritingTarget] = useState<string | null>(null)
  const [quizPlaying, setQuizPlaying] = useState(false)

  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // À chaque changement d'onglet, on revient en haut de page
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])

  useEffect(() => {
    saveStats(stats)
  }, [stats])

  const navigate = useCallback((next: Route) => {
    if (window.location.hash !== `#/${next}`) window.location.hash = `#/${next}`
    setRoute(next)
  }, [])

  const go = useCallback(
    (next: Route) => {
      if (next !== 'ecriture') setWritingTarget(null)
      navigate(next)
    },
    [navigate],
  )

  const openWriting = useCallback(
    (kana: string) => {
      setWritingTarget(kana)
      navigate('ecriture')
    },
    [navigate],
  )

  const recordAnswer = useCallback((kanaId: string, correct: boolean) => {
    setStats((prev) => applyAnswer(prev, kanaId, correct))
  }, [])

  const resetStats = useCallback(() => {
    setStats({})
  }, [])

  return (
    <div className="flex min-h-screen flex-col pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:pb-0">
      <Header route={route} onNavigate={go} />

      <main className="flex-1">
        {route === 'kana' && <KanaPage stats={stats} onPractice={openWriting} onQuiz={() => go('quiz')} />}
        {route === 'ecriture' && <WritingPage target={writingTarget} />}
        {route === 'quiz' && <QuizPage onStats={recordAnswer} onPlayingChange={setQuizPlaying} />}
        {route === 'progression' && <ProgressPage stats={stats} onReset={resetStats} onQuiz={() => go('quiz')} />}
      </main>

      <Footer />
      {!(route === 'quiz' && quizPlaying) && <BottomNav route={route} onNavigate={go} />}
    </div>
  )
}
