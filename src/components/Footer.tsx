export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/[0.06]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-xs text-sumi-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <span className="font-jp font-bold text-sumi-400">JPStudy</span> — apprendre les kana, un trait à la fois.
          Progression enregistrée dans votre navigateur.
        </p>
        <p className="sm:text-right">
          Audio : synthèse vocale du navigateur (ja-JP), voix et vitesse réglables via l'icône haut-parleur.
          Tracés :{' '}
          <a
            href="https://kanjivg.tagaini.net"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-sumi-600 underline-offset-2 transition-colors hover:text-sumi-300"
          >
            KanjiVG
          </a>{' '}
          (CC BY-SA 3.0).
        </p>
      </div>
    </footer>
  )
}
