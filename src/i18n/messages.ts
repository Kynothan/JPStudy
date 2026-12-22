import type { KanaScript, RowId } from '../data/kana'
import type { QuizMode } from '../lib/quiz'

export type Lang = 'fr' | 'en'

export const fr = {
  meta: {
    title: 'JPStudy — Apprendre les kana',
    description:
      "Apprenez les hiragana et les katakana à votre rythme : tableaux interactifs, audio, ordre des traits, entraînement à l'écriture et quiz ciblés.",
  },
  nav: {
    kana: 'Kana',
    ecriture: 'Écriture',
    quiz: 'Entraînement',
    progression: 'Progression',
    mainAria: 'Navigation principale',
    homeAria: 'JPStudy — accueil',
    brandSub: 'Kana · かな',
  },
  common: {
    listen: 'Écouter',
    close: 'Fermer',
    next: 'Suivant',
  },
  theme: {
    groupAria: "Thème d'affichage",
    light: 'Thème clair',
    dark: 'Thème sombre',
    system: 'Thème du système',
  },
  lang: {
    groupAria: 'Changer de langue',
    fr: 'Français',
    en: 'English',
  },
  rows: {
    a: { label: 'Voyelles', short: 'Voyelles' },
    ka: { label: 'Série K', short: 'K' },
    sa: { label: 'Série S', short: 'S' },
    ta: { label: 'Série T', short: 'T' },
    na: { label: 'Série N', short: 'N' },
    ha: { label: 'Série H', short: 'H' },
    ma: { label: 'Série M', short: 'M' },
    ya: { label: 'Série Y', short: 'Y' },
    ra: { label: 'Série R', short: 'R' },
    wa: { label: 'Série W', short: 'W' },
    n: { label: 'N nasalisé', short: 'ん' },
  } as Record<RowId, { label: string; short: string }>,
  scripts: {
    hiragana: {
      name: 'Hiragana',
      jp: 'ひらがな',
      tagline: "L'écriture cursive, celle des mots japonais",
    },
    katakana: {
      name: 'Katakana',
      jp: 'カタカナ',
      tagline: "L'écriture anguleuse, celle des emprunts",
    },
  } as Record<KanaScript, { name: string; jp: string; tagline: string }>,
  mastery: ['À découvrir', 'En cours', 'En bonne voie', 'Maîtrisé'] as [string, string, string, string],

  kanaPage: {
    eyebrow: 'Hiragana & Katakana',
    eyebrowJp: 'ひらがな・カタカナ',
    titleLead: 'Maîtrisez les kana,',
    titleAccent: 'un trait à la fois.',
    intro:
      "Les 46 hiragana et les 46 katakana réunis dans un tableau interactif : cliquez sur un kana pour l'écouter, découvrir l'ordre de ses traits et vous entraîner à l'écrire. Puis vérifiez vos acquis avec des quiz ciblés.",
    ctaQuiz: 'Lancer un entraînement',
    ctaTables: 'Explorer les tableaux',
    factAudio: 'Audio japonais',
    factStrokes: 'Ordre des traits animé',
    factQuiz: 'Quiz par série',
    specimenLabel: 'Spécimen',
    specimenTitle: 'Les cinq voyelles',
    specimenHint: 'Cliquez pour écouter',
    tablesTitle: 'Tableaux gojūon',
    tablesSummary: (total: number, learned: number) =>
      `${total} kana · ${learned} déjà découvert${learned > 1 ? 's' : ''}.`,
    tablesHint: "Cliquez sur un kana pour l'écouter et ouvrir sa fiche.",
    scriptTabAria: "Choisir l'écriture",
    seenCount: (learned: number, total: number) => `${learned}/${total} vus`,
    rowListenAria: (label: string) => `Écouter toute la série ${label}`,
    rowListenTitle: (label: string) => `Écouter la série ${label}`,
    kanaAria: (kana: string, romaji: string) => `${kana} — ${romaji}`,
    legendNote:
      'Le point en haut à droite de chaque case indique votre progression : or = en cours, indigo = en bonne voie, vert = maîtrisé.',
  },

  detail: {
    dialogAria: (kana: string) => `Détails du kana ${kana}`,
    alt: 'Aussi transcrit',
    practice: "S'entraîner à écrire",
    noVoiceWarning:
      "Aucune voix japonaise détectée sur cet appareil : l'audio peut être muet. Vous pouvez en installer une dans les paramètres linguistiques du système.",
    notReviewed: 'Pas encore révisé',
    stats: (seen: number, accuracy: number) =>
      `${seen} réponse${seen > 1 ? 's' : ''} · ${accuracy} % de réussite`,
  },

  strokes: {
    title: 'Ordre des traits',
    counter: (shown: number, total: number) => `${shown} / ${total} trait${total > 1 ? 's' : ''}`,
    prev: 'Trait précédent',
    next: 'Trait suivant',
    play: 'Lire le tracé',
    pause: 'Mettre en pause',
    replay: 'Rejouer le tracé',
    reset: 'Recommencer le tracé',
    ariaAnim: (kana: string) => `Animation de l'ordre des traits pour ${kana}`,
    hint: 'Un trait se trace de haut en bas et de gauche à droite.',
  },

  writingPage: {
    eyebrow: 'Écriture · 書き方',
    title: 'Apprenez à tracer chaque kana',
    intro:
      "Choisissez un kana, observez l'ordre des traits, puis reproduisez-le dans la case. Le modèle en filigrane peut être masqué pour tester votre mémoire.",
    infoLine: (script: string, gojuon: string, row: string) => `${script} · ${gojuon} · ${row}`,
    noVoiceWarning:
      'Aucune voix japonaise détectée sur cet appareil : le bouton « Écouter » peut rester muet.',
    showGuide: 'Afficher le modèle',
    clearPad: 'Effacer le tracé',
    pickerTitle: 'Choisir un kana',
    scriptTabsAria: "Choisir l'écriture",
    pickerTip:
      'Astuce : commencez par la série des voyelles (あいうえお), puis ajoutez les séries K, S et T.',
    tipsTitle: 'Bon à savoir',
    tips: [
      'Un trait se trace toujours de haut en bas et de gauche à droite.',
      'Les courbes se font en un seul geste, sans repasser sur le trait.',
      'Chaque kana correspond à un son (sauf ん / ン, noté « n »).',
    ],
    padAria: (kana: string) => `Zone de tracé pour le kana ${kana}`,
    padHint: 'Tracez le kana ici à la souris ou au doigt',
    kanaAria: (kana: string, romaji: string) => `${kana} (${romaji})`,
  },

  quiz: {
    eyebrow: 'Entraînement · 練習',
    title: 'Testez vos kana',
    intro:
      'Choisissez les séries et le type de questions. Chaque réponse alimente votre suivi de progression.',
    sectionScript: 'Écriture',
    sectionRows: 'Séries à réviser',
    sectionMode: 'Type de questions',
    sectionCount: 'Nombre de questions',
    selectAll: 'Tout sélectionner',
    selectNone: 'Tout désélectionner',
    scriptChoices: { hiragana: 'Hiragana', katakana: 'Katakana', both: 'Les deux' } as Record<
      KanaScript | 'both',
      string
    >,
    modes: {
      mix: { label: 'Mix', hint: 'Les trois modes en alternance', prompt: '' },
      'kana-to-romaji': {
        label: 'Kana → Rōmaji',
        hint: 'Lisez le kana et choisissez sa transcription.',
        prompt: 'Comment se lit ce kana ?',
      },
      'romaji-to-kana': {
        label: 'Rōmaji → Kana',
        hint: 'Retrouvez le kana qui se prononce ainsi.',
        prompt: 'Quel kana correspond à ce son ?',
      },
      'listen-to-kana': {
        label: 'Écoute → Kana',
        hint: 'Écoutez le son, puis choisissez le kana.',
        prompt: 'Quel kana entendez-vous ?',
      },
    } as Record<QuizMode | 'mix', { label: string; hint: string; prompt: string }>,
    noVoiceWarning:
      "Aucune voix japonaise détectée sur cet appareil : le mode « Écoute » risque d'être muet. Vous pouvez installer une voix japonaise dans les paramètres linguistiques du système.",
    poolSummary: (kana: number, questions: number) =>
      kana === 0
        ? `Aucun kana sélectionné · ${questions} questions`
        : `${kana} kana sélectionné${kana > 1 ? 's' : ''} · ${questions} questions`,
    poolEmptyHint: 'Sélectionnez au moins une série pour commencer.',
    poolReadyHint: 'Bon courage ! Chaque réponse est enregistrée localement.',
    start: 'Lancer le quiz',
    quit: 'Quitter',
    questionOf: (index: number, total: number) => `Question ${index} / ${total}`,
    score: (n: number) => `Score ${n}`,
    reviewSession: 'Révision des erreurs',
    keyboardHint: 'Touches 1–4 pour répondre, Entrée pour continuer.',
    listenAria: 'Écouter le son',
    goodAnswer: 'Bonne réponse !',
    correctWas: 'La bonne réponse était',
    listenAnswerAria: 'Écouter la bonne réponse',
    answeredWrong: (answer: string) => `Vous avez répondu « ${answer} »`,
    done: {
      sessionDone: 'Session terminée',
      perfect: 'Parfait, aucun faux pas ! 完璧',
      great: 'Excellent travail !',
      good: 'Bien joué, ça progresse !',
      keepGoing: "C'est en pratiquant que ça rentre.",
      correctAnswers: 'Bonnes réponses',
      mistakes: 'Erreurs',
      toReview: 'À revoir',
      kanaCount: (n: number) => `${n} kana`,
      noMistakes:
        'Aucune erreur à revoir. Changez de mode ou augmentez le nombre de questions pour corser le tout !',
      reviewMistakes: 'Réviser mes erreurs',
      replay: 'Rejouer',
      newSession: 'Nouvelle session',
    },
  },

  progressPage: {
    eyebrow: 'Progression · 進捗',
    title: 'Votre parcours kana',
    intro:
      'Les statistiques sont calculées à partir de vos réponses aux quiz et enregistrées uniquement dans ce navigateur.',
    cards: {
      discovered: 'Kana découverts',
      mastered: 'Kana maîtrisés',
      accuracy: 'Précision',
      answers: 'Réponses données',
      ofTotal: (total: number) => `sur ${total}`,
      accuracySub: (correct: number, attempts: number) => `${correct} / ${attempts} réponses`,
      answersSub: 'quiz terminés ou en cours',
    },
    empty: {
      title: "Aucune réponse enregistrée pour l'instant",
      body: "Lancez votre premier entraînement : les kana travaillés apparaîtront ici avec leur niveau de maîtrise.",
      cta: 'Lancer un entraînement',
    },
    scriptSeen: (seen: number, mastered: number, total: number) =>
      `${seen} découvert${seen > 1 ? 's' : ''} · ${mastered} maîtrisé${mastered > 1 ? 's' : ''} sur ${total}`,
    tileTitle: (kana: string, romaji: string, mastery: string, stats: string) =>
      `${kana} (${romaji}) — ${mastery}${stats ? ` · ${stats}` : ''}`,
    tileStats: (correct: number, seen: number, accuracy: number) =>
      `${correct}/${seen} réussites (${accuracy} %)`,
    tileAria: (kana: string, romaji: string, mastery: string) =>
      `${kana} (${romaji}) — ${mastery}. Écouter`,
    clickHint: "Cliquez sur un kana pour l'écouter.",
    legend: 'Légende',
    weakTitle: 'Kana à revoir en priorité',
    weakEmptyNoData:
      "Pas encore de données : vos kana fragiles s'afficheront après quelques quiz.",
    weakEmptyGood: 'Aucun kana sous 80 % de réussite. Continuez comme ça !',
    weakAnswers: (n: number) => `${n} réponse${n > 1 ? 's' : ''}`,
    practice: "S'entraîner",
    resetTitle: 'Réinitialiser',
    resetBody:
      'Efface toutes les statistiques enregistrées dans ce navigateur (kana découverts, précision, erreurs). Cette action est irréversible.',
    resetConfirm: 'Oui, tout effacer',
    resetCancel: 'Annuler',
    resetButton: 'Réinitialiser ma progression',
  },

  voice: {
    buttonAria: 'Réglages de la voix',
    buttonTitle: (name: string) => `Voix : ${name}`,
    panelAria: 'Réglages de la voix',
    title: 'Voix japonaise',
    subtitle: "Voix et vitesse d'écoute",
    voiceLabel: 'Voix',
    speedLabel: 'Vitesse',
    slower: 'Plus lent',
    faster: 'Plus rapide',
    speedValue: (rate: number) => `×${rate.toFixed(2).replace('.', ',')}`,
    test: 'Tester',
    testAria: (kana: string) => `Écouter ${kana}`,
    testWord: 'こんにちは',
    unsupported: "La synthèse vocale n'est pas disponible dans ce navigateur.",
    noJaVoice: 'Aucune voix japonaise détectée sur cet appareil.',
    chooseBest: 'Choisissez celle qui vous paraît la plus naturelle.',
    legacyWarning:
      "Les voix disponibles sur cet appareil sont des voix système anciennes, souvent robotiques. Pour une voix bien plus naturelle : ouvrez le site dans Microsoft Edge (voix neuronale « Nanami ») ou ajoutez une voix japonaise dans Paramètres → Heure et langue → Langue et région.",
    naturalHint:
      "La vitesse par défaut est volontairement lente pour bien distinguer chaque son. Sur Windows, Microsoft Edge propose la voix neuronale « Nanami », particulièrement naturelle.",
  },

  footer: {
    tagline:
      'Apprendre les kana, un trait à la fois. Progression enregistrée dans votre navigateur.',
    audioCredit: 'Audio : synthèse vocale du navigateur (ja-JP), voix et vitesse réglables.',
    strokesCredit: 'Tracés :',
    licence: 'CC BY-SA 3.0',
  },
}

export type Messages = typeof fr

export const en: Messages = {
  meta: {
    title: 'JPStudy — Learn the kana',
    description:
      'Learn hiragana and katakana at your own pace: interactive charts, audio, stroke order, handwriting practice and focused quizzes.',
  },
  nav: {
    kana: 'Kana',
    ecriture: 'Writing',
    quiz: 'Practice',
    progression: 'Progress',
    mainAria: 'Main navigation',
    homeAria: 'JPStudy — home',
    brandSub: 'Kana · かな',
  },
  common: {
    listen: 'Listen',
    close: 'Close',
    next: 'Next',
  },
  theme: {
    groupAria: 'Display theme',
    light: 'Light theme',
    dark: 'Dark theme',
    system: 'System theme',
  },
  lang: {
    groupAria: 'Change language',
    fr: 'Français',
    en: 'English',
  },
  rows: {
    a: { label: 'Vowels', short: 'Vowels' },
    ka: { label: 'K row', short: 'K' },
    sa: { label: 'S row', short: 'S' },
    ta: { label: 'T row', short: 'T' },
    na: { label: 'N row', short: 'N' },
    ha: { label: 'H row', short: 'H' },
    ma: { label: 'M row', short: 'M' },
    ya: { label: 'Y row', short: 'Y' },
    ra: { label: 'R row', short: 'R' },
    wa: { label: 'W row', short: 'W' },
    n: { label: 'Syllabic N', short: 'ん' },
  },
  scripts: {
    hiragana: {
      name: 'Hiragana',
      jp: 'ひらがな',
      tagline: 'The cursive script — for native Japanese words',
    },
    katakana: {
      name: 'Katakana',
      jp: 'カタカナ',
      tagline: 'The angular script — for loanwords and sound effects',
    },
  },
  mastery: ['Not yet seen', 'Learning', 'Getting there', 'Mastered'],

  kanaPage: {
    eyebrow: 'Hiragana & Katakana',
    eyebrowJp: 'ひらがな・カタカナ',
    titleLead: 'Learn the kana,',
    titleAccent: 'one stroke at a time.',
    intro:
      'All 46 hiragana and 46 katakana in one interactive chart: click a kana to hear it, study its stroke order and practise writing it — then check what stuck with a focused quiz.',
    ctaQuiz: 'Start a quiz',
    ctaTables: 'Browse the charts',
    factAudio: 'Japanese audio',
    factStrokes: 'Animated stroke order',
    factQuiz: 'Row-by-row quizzes',
    specimenLabel: 'Specimen',
    specimenTitle: 'The five vowels',
    specimenHint: 'Click to listen',
    tablesTitle: 'Gojūon charts',
    tablesSummary: (total: number, learned: number) =>
      `${total} kana · ${learned} learned so far.`,
    tablesHint: 'Click a kana to hear it and open its card.',
    scriptTabAria: 'Choose the script',
    seenCount: (learned: number, total: number) => `${learned}/${total} seen`,
    rowListenAria: (label: string) => `Listen to the whole ${label}`,
    rowListenTitle: (label: string) => `Listen to the ${label}`,
    kanaAria: (kana: string, romaji: string) => `${kana} — ${romaji}`,
    legendNote:
      'The dot in the top-right corner of each cell shows your progress: gold = learning, indigo = getting there, green = mastered.',
  },

  detail: {
    dialogAria: (kana: string) => `Details for the kana ${kana}`,
    alt: 'Also written',
    practice: 'Practise writing',
    noVoiceWarning:
      'No Japanese voice was found on this device, so audio may be silent. You can add one in your system language settings.',
    notReviewed: 'Not reviewed yet',
    stats: (seen: number, accuracy: number) =>
      `${seen} answer${seen > 1 ? 's' : ''} · ${accuracy}% accuracy`,
  },

  strokes: {
    title: 'Stroke order',
    counter: (shown: number, total: number) =>
      `${shown} / ${total} stroke${total > 1 ? 's' : ''}`,
    prev: 'Previous stroke',
    next: 'Next stroke',
    play: 'Play stroke order',
    pause: 'Pause',
    replay: 'Replay stroke order',
    reset: 'Restart stroke order',
    ariaAnim: (kana: string) => `Stroke order animation for ${kana}`,
    hint: 'Strokes always run top to bottom and left to right.',
  },

  writingPage: {
    eyebrow: 'Writing · 書き方',
    title: 'Learn to write every kana',
    intro:
      'Pick a kana, watch its stroke order, then draw it in the box. Hide the guide to test your memory.',
    infoLine: (script: string, gojuon: string, row: string) => `${script} · ${gojuon} · ${row}`,
    noVoiceWarning: 'No Japanese voice found on this device: the “Listen” button may stay silent.',
    showGuide: 'Show guide',
    clearPad: 'Clear drawing',
    pickerTitle: 'Choose a kana',
    scriptTabsAria: 'Choose the script',
    pickerTip: 'Tip: start with the vowel row (あいうえお), then add the K, S and T rows.',
    tipsTitle: 'Good to know',
    tips: [
      'Strokes always run top to bottom and left to right.',
      'Curves are drawn in one motion, without retracing.',
      'Each kana is one sound (except ん / ン, written “n”).',
    ],
    padAria: (kana: string) => `Drawing area for the kana ${kana}`,
    padHint: 'Draw the kana here with your mouse or finger',
    kanaAria: (kana: string, romaji: string) => `${kana} (${romaji})`,
  },

  quiz: {
    eyebrow: 'Practice · 練習',
    title: 'Test your kana',
    intro:
      'Pick the rows and the type of questions. Every answer feeds your progress tracking.',
    sectionScript: 'Script',
    sectionRows: 'Rows to review',
    sectionMode: 'Question type',
    sectionCount: 'Number of questions',
    selectAll: 'Select all',
    selectNone: 'Clear all',
    scriptChoices: { hiragana: 'Hiragana', katakana: 'Katakana', both: 'Both' },
    modes: {
      mix: { label: 'Mix', hint: 'All three modes in rotation', prompt: '' },
      'kana-to-romaji': {
        label: 'Kana → Romaji',
        hint: 'Read the kana and pick its transcription.',
        prompt: 'How is this kana read?',
      },
      'romaji-to-kana': {
        label: 'Romaji → Kana',
        hint: 'Find the kana that sounds like this.',
        prompt: 'Which kana matches this sound?',
      },
      'listen-to-kana': {
        label: 'Listen → Kana',
        hint: 'Listen, then pick the kana you heard.',
        prompt: 'Which kana do you hear?',
      },
    },
    noVoiceWarning:
      "No Japanese voice found on this device, so Listen mode may be silent. You can add one in your system language settings.",
    poolSummary: (kana: number, questions: number) =>
      kana === 0
        ? `No kana selected · ${questions} questions`
        : `${kana} kana selected · ${questions} questions`,
    poolEmptyHint: 'Select at least one row to begin.',
    poolReadyHint: 'Good luck! Every answer is saved locally.',
    start: 'Start quiz',
    quit: 'Quit',
    questionOf: (index: number, total: number) => `Question ${index} of ${total}`,
    score: (n: number) => `Score ${n}`,
    reviewSession: 'Mistake review',
    keyboardHint: 'Press 1–4 to answer, Enter to continue.',
    listenAria: 'Play the sound',
    goodAnswer: 'Correct!',
    correctWas: 'The right answer was',
    listenAnswerAria: 'Play the correct answer',
    answeredWrong: (answer: string) => `You answered “${answer}”`,
    done: {
      sessionDone: 'Session complete',
      perfect: 'Perfect — no slips! 完璧',
      great: 'Great work!',
      good: 'Nice one, it’s coming together!',
      keepGoing: 'Practice is how it sticks.',
      correctAnswers: 'Correct answers',
      mistakes: 'Mistakes',
      toReview: 'To review',
      kanaCount: (n: number) => `${n} kana`,
      noMistakes:
        'Nothing to review. Try another mode or more questions to raise the bar!',
      reviewMistakes: 'Review my mistakes',
      replay: 'Play again',
      newSession: 'New session',
    },
  },

  progressPage: {
    eyebrow: 'Progress · 進捗',
    title: 'Your kana progress',
    intro:
      'Stats are computed from your quiz answers and stored only in this browser.',
    cards: {
      discovered: 'Kana seen',
      mastered: 'Kana mastered',
      accuracy: 'Accuracy',
      answers: 'Answers given',
      ofTotal: (total: number) => `of ${total}`,
      accuracySub: (correct: number, attempts: number) => `${correct} / ${attempts} answers`,
      answersSub: 'from quizzes so far',
    },
    empty: {
      title: 'No answers recorded yet',
      body: 'Start your first quiz: the kana you work on will show up here with their mastery level.',
      cta: 'Start a quiz',
    },
    scriptSeen: (seen: number, mastered: number, total: number) =>
      `${seen} seen · ${mastered} mastered of ${total}`,
    tileTitle: (kana: string, romaji: string, mastery: string, stats: string) =>
      `${kana} (${romaji}) — ${mastery}${stats ? ` · ${stats}` : ''}`,
    tileStats: (correct: number, seen: number, accuracy: number) =>
      `${correct}/${seen} correct (${accuracy}%)`,
    tileAria: (kana: string, romaji: string, mastery: string) =>
      `${kana} (${romaji}) — ${mastery}. Listen`,
    clickHint: 'Click a kana to hear it.',
    legend: 'Legend',
    weakTitle: 'Kana to review first',
    weakEmptyNoData: 'No data yet: your weak kana will show up after a few quizzes.',
    weakEmptyGood: 'No kana below 80% accuracy. Keep it up!',
    weakAnswers: (n: number) => `${n} answer${n > 1 ? 's' : ''}`,
    practice: 'Practise',
    resetTitle: 'Reset',
    resetBody:
      'Erases every stat stored in this browser (seen kana, accuracy, mistakes). This cannot be undone.',
    resetConfirm: 'Yes, erase everything',
    resetCancel: 'Cancel',
    resetButton: 'Reset my progress',
  },

  voice: {
    buttonAria: 'Voice settings',
    buttonTitle: (name: string) => `Voice: ${name}`,
    panelAria: 'Voice settings',
    title: 'Japanese voice',
    subtitle: 'Listening voice and speed',
    voiceLabel: 'Voice',
    speedLabel: 'Speed',
    slower: 'Slower',
    faster: 'Faster',
    speedValue: (rate: number) => `×${rate.toFixed(2)}`,
    test: 'Test',
    testAria: (kana: string) => `Listen to ${kana}`,
    testWord: 'こんにちは',
    unsupported: 'Speech synthesis is not available in this browser.',
    noJaVoice: 'No Japanese voice found on this device.',
    chooseBest: 'Pick the one that sounds most natural to you.',
    legacyWarning:
      'The voices on this device are older system voices, which tend to sound robotic. For a far more natural voice, open the site in Microsoft Edge (the “Nanami” neural voice) or add a Japanese voice in Settings → Time & language → Language & region.',
    naturalHint:
      'The default speed is deliberately on the slow side so each sound stays distinct. On Windows, Microsoft Edge offers the “Nanami” neural voice, which sounds especially natural.',
  },

  footer: {
    tagline: 'Learn the kana, one stroke at a time. Progress is saved in your browser.',
    audioCredit: 'Audio: browser speech synthesis (ja-JP), with adjustable voice and speed.',
    strokesCredit: 'Stroke data:',
    licence: 'CC BY-SA 3.0',
  },
}

export const MESSAGES: Record<Lang, Messages> = { fr, en }
