import type { KanaScript, RowId } from '../data/kana'
import type { ReadingRuleId } from '../data/reading'
import type { WordThemeId } from '../data/words'
import type { PracticeMode, WordPracticeMode } from '../lib/practice'

export type Lang = 'fr' | 'en'

export const fr = {
  meta: {
    title: 'JPStudy — Apprendre les kana',
    description:
      "Apprenez les hiragana et les katakana à votre rythme : tableaux interactifs, audio, ordre des traits, entraînement à l'écriture et quiz ciblés.",
  },
  nav: {
    kana: 'Kana',
    writing: 'Écriture',
    practice: 'Entraînement',
    reading: 'Règles',
    progress: 'Progression',
    mainAria: 'Navigation principale',
    homeAria: 'JPStudy — accueil',
    brandSub: 'Kana · かな',
    support: 'Soutenir',
    supportAria: 'Soutenir le site sur Ko-fi',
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
    ga: { label: 'Série G (voisée)', short: 'G' },
    za: { label: 'Série Z (voisée)', short: 'Z' },
    da: { label: 'Série D (voisée)', short: 'D' },
    ba: { label: 'Série B (voisée)', short: 'B' },
    pa: { label: 'Série P (semi-voisée)', short: 'P' },
    kya: { label: 'Combinaisons KY', short: 'KY' },
    sha: { label: 'Combinaisons SH', short: 'SH' },
    cha: { label: 'Combinaisons CH', short: 'CH' },
    nya: { label: 'Combinaisons NY', short: 'NY' },
    hya: { label: 'Combinaisons HY', short: 'HY' },
    mya: { label: 'Combinaisons MY', short: 'MY' },
    rya: { label: 'Combinaisons RY', short: 'RY' },
    gya: { label: 'Combinaisons GY', short: 'GY' },
    ja: { label: 'Combinaisons J', short: 'J' },
    bya: { label: 'Combinaisons BY', short: 'BY' },
    pya: { label: 'Combinaisons PY', short: 'PY' },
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
      "Les 46 hiragana et les 46 katakana, leurs sons voisés et leurs combinaisons, réunis dans des tableaux interactifs : cliquez sur un kana pour l'écouter, découvrir l'ordre de ses traits et vous entraîner à l'écrire. Puis vérifiez vos acquis avec des quiz ciblés.",
    ctaQuiz: 'Lancer un entraînement',
    ctaTables: 'Explorer les tableaux',
    factAudio: 'Audio japonais',
    factStrokes: 'Ordre des traits animé',
    factQuiz: 'Quiz par série',
    specimenLabel: 'Spécimen',
    specimenTitle: 'Les cinq voyelles',
    specimenHint: 'Cliquez pour écouter',
    scriptsLabel: 'Deux écritures, deux usages',
    scriptNotes: {
      hiragana:
        "Sert à écrire le japonais courant : la grammaire (particules comme は, が, を), les terminaisons des verbes et des adjectifs, et les mots sans kanji. Ses formes arrondies viennent de kanji simplifiés par la calligraphie.",
      katakana:
        "Sert aux emprunts récents : mots venus d’autres langues (コンピューター), noms étrangers (アメリカ), onomatopées et bruitages des mangas (ドキドキ), et à mettre un mot en valeur. Ses formes anguleuses sont tirées de parties de kanji.",
    },
    scriptsNote:
      "Les deux écritures notent exactement les mêmes 46 sons : changer d’écriture ne change pas la prononciation (あ et ア se lisent tous les deux « a »).",
    voicedTitle: 'Sons voisés',
    voicedNote:
      "Les deux petits traits (゛, dakuten) voisent la consonne — か → が — et le petit rond (゜, handakuten) rend la consonne semi-voisée : は → ぱ.",
    yoonTitle: 'Combinaisons (yōon)',
    yoonNote:
      "Un kana de la série き, し, ち, に, ひ, み, り (ou sa forme voisée) suivi d’un petit ゃ, ゅ ou ょ forme un seul son : き + ゃ → kya.",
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
    supportTitle: 'Un site gratuit, sans publicité',
    supportBody:
      "JPStudy est gratuit et sans publicité. Vous pouvez soutenir sa création en m'offrant un café sur Ko-fi.",
    supportCta: 'Soutenir sur Ko-fi',
  },
  detail: {
    dialogAria: (kana: string) => `Détails du kana ${kana}`,
    alt: 'Aussi transcrit',
    practice: "S'entraîner à écrire",
    yoonNoStrokes:
      "Une combinaison (yōon) s'écrit avec deux caractères — par exemple き + ゃ. Elle n'a donc pas d'ordre des traits propre : voir l'ordre des traits de chaque kana séparément.",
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
    play: 'Lire le tracé en boucle',
    pause: 'Mettre en pause',
    replay: 'Refaire le tracé',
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
    clearPad: 'Tout effacer',
    undoStroke: 'Effacer le dernier trait',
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

  wordThemes: {
    animals: 'Animaux',
    food: 'Nourriture',
    nature: 'Nature',
    life: 'Quotidien',
  } as Record<WordThemeId, string>,
  reading: {
    eyebrow: 'Règles de lecture · 読み方',
    title: 'Les règles de lecture',
    intro:
      "Cinq règles suffisent pour lire presque tous les textes en kana. Touchez un exemple pour l'écouter.",
    listenHint: 'Touchez un exemple pour l’écouter',
    examplesAria: (kana: string) => `Écouter ${kana}`,
    rules: {
      particles: {
        title: 'Les particules changent de son',
        body: "Quand un kana est une particule grammaticale, il change de prononciation : は se lit « wa », へ se lit « e » et を se lit « o » (を ne s'écrit que comme particule).",
      },
      sokuon: {
        title: 'Le petit っ : une pause',
        body: "Un petit っ devant une consonne marque une courte pause : la consonne suivante est comme doublée. En rōmaji, on double cette consonne (kitte, gakkō).",
      },
      longVowels: {
        title: 'Les voyelles longues',
        body: "Quand une voyelle de la même série suit une voyelle, le son est tenu deux fois plus longtemps : お + う, お + お, え + い, う + う. En rōmaji, on écrit souvent â, ô, û ou ei.",
      },
      n: {
        title: 'Le ん',
        body: "ん ne se prononce jamais seul : il forme une syllabe qui se termine par un « n » et prend l'articulation de la consonne suivante (m devant m, b, p ; n ailleurs).",
      },
      yoon: {
        title: 'Les combinaisons (yōon)',
        body: "Un kana de la série き, し, ち, に, ひ, み, り (ou leur forme voisée) suivi d'un petit ゃ, ゅ ou ょ forme un seul son : き + ゃ → kya. Avec し, ち et じ, la lecture change : sha, cha, ja.",
      },
    } as Record<ReadingRuleId, { title: string; body: string }>,
  },

  practice: {
    eyebrow: 'Entraînement · 練習',
    categoryLabel: 'Catégorie',
    categoryKana: 'Kana',
    categoryWords: 'Mots',
    categoryWordsJp: 'ことば',
    titleWords: 'Testez vos mots',
    introWords:
      'Choisissez les mots et les types de questions : lire, retrouver, écouter, écrire la lecture ou écrire en japonais.',
    sectionWords: 'Mots à réviser',
    wordPoolSummary: (words: number, scripts: number) =>
      words === 0
        ? 'Aucun mot sélectionné'
        : `${words} mot${words > 1 ? 's' : ''} · ${scripts} écriture${scripts > 1 ? 's' : ''} · session illimitée`,
    wordPoolEmptyHint: 'Sélectionnez au moins un mot pour commencer.',
    wordScriptEmptyHint: 'Choisissez au moins une écriture (hiragana ou katakana).',
    wordModes: {
      'word-to-romaji': {
        label: 'Lire un mot',
        hint: "Un mot s'affiche : choisissez sa lecture en rōmaji.",
        prompt: 'Comment se lit ce mot ?',
      },
      'romaji-to-word': {
        label: 'Retrouver un mot',
        hint: 'Un mot est donné en rōmaji et son joué : choisissez-le en japonais.',
        prompt: 'Quel mot correspond à cette lecture ?',
      },
      'listen-to-word': {
        label: 'Écouter un mot',
        hint: 'Un mot est prononcé : choisissez celui que vous entendez.',
        prompt: 'Quel mot entendez-vous ?',
      },
      'word-to-typing': {
        label: 'Écrire la lecture',
        hint: "Un mot s'affiche : tapez sa lecture en rōmaji (ex. sushi).",
        prompt: 'Écrivez la lecture de ce mot',
      },
      'romaji-to-kana-typing': {
        label: 'Écrire un mot',
        hint: 'Un mot est donné en rōmaji : composez-le avec les kana (pas de dessin).',
        prompt: 'Écrivez ce mot en japonais',
      },
    } as Record<WordPracticeMode, { label: string; hint: string; prompt: string }>,
    drawNeedsStrokesHint:
      "Le dessin compare les traits : cochez au moins une série de base ou voisée (les combinaisons n'ont pas de tracé propre).",
    keyboardHintCompose: 'Touchez les kana ou tapez au clavier japonais, puis validez.',
    composeAria: 'Votre réponse en kana',
    composeEmpty: 'Touchez les kana ou tapez ici',
    composeBackspace: 'Effacer le dernier kana',
    composeClear: 'Tout effacer',
    composeValidate: 'Valider',
    composeKeyAria: (kana: string) => `Ajouter ${kana}`,
    wordMeaningLine: (emoji: string, meaning: string) => `${emoji} ${meaning}`,
    title: 'Testez vos kana',
    intro:
      'Choisissez les écritures, les séries et les types de questions. Chaque réponse alimente votre suivi de progression.',
    sectionScript: 'Écriture',
    sectionRows: 'Séries à réviser',
    sectionMode: 'Type de questions',
    selectAll: 'Tout sélectionner',
    selectNone: 'Tout désélectionner',
    modes: {
      'kana-to-romaji': {
        label: 'Lire un kana',
        hint: "Un kana s'affiche : choisissez sa lecture en rōmaji.",
        prompt: 'Comment se lit ce kana ?',
      },
      'romaji-to-kana': {
        label: 'Retrouver le kana',
        hint: 'Le son est joué : choisissez le kana qui correspond.',
        prompt: 'Quel kana correspond à ce son ?',
      },
      'listen-to-kana': {
        label: 'Écouter un son',
        hint: 'Un son est joué : choisissez le kana que vous entendez.',
        prompt: 'Quel kana entendez-vous ?',
      },
      'kana-to-typing': {
        label: 'Écrire la lecture',
        hint: "Un kana s'affiche : tapez sa lecture au clavier (ex. a).",
        prompt: 'Écrivez la lecture de ce kana',
      },
      'romaji-to-kana-typing': {
        label: 'Écrire un kana',
        hint: "Une lecture s'affiche : écrivez le kana correspondant (clavier japonais ou pavé de kana).",
        prompt: 'Écrivez le kana correspondant',
      },
      'romaji-to-drawing': {
        label: 'Dessiner le kana',
        hint: "Une lecture s'affiche : dessinez le kana trait par trait (chaque trait est vérifié).",
        prompt: 'Dessinez le kana correspondant',
      },
    } as Record<PracticeMode, { label: string; hint: string; prompt: string }>,
    noVoiceWarning:
      "Aucune voix japonaise détectée sur cet appareil : le mode « Écoute » risque d'être muet. Vous pouvez installer une voix japonaise dans les paramètres linguistiques du système.",
    poolSummary: (kana: number) =>
      kana === 0
        ? 'Aucun kana sélectionné'
        : `${kana} kana sélectionné${kana > 1 ? 's' : ''} · session illimitée`,
    poolEmptyHint: 'Sélectionnez au moins une série pour commencer.',
    modesEmptyHint: 'Choisissez au moins un type de questions.',
    poolReadyHint: "La session continue jusqu'à ce que vous cliquiez sur « Terminer ».",
    start: "Lancer l'entraînement",
    quit: 'Quitter',
    finish: 'Terminer',
    questionNumber: (n: number) => `Question ${n}`,
    score: (n: number) => `Score ${n}`,
    reviewSession: 'Révision des erreurs',
    keyboardHint: 'Touches 1–4 pour répondre, Entrée pour continuer.',
    clickHint: 'Cliquez n’importe où (ou Entrée) pour continuer.',
    keyboardHintTyping: 'Entrée pour valider, puis Entrée pour continuer.',
    keyboardHintDraw: 'Dessinez le kana dans l’écriture indiquée : chaque trait est vérifié automatiquement.',
    listenAria: 'Écouter le son',
    goodAnswer: 'Bonne réponse !',
    correctWas: 'La bonne réponse était',
    listenAnswerAria: 'Écouter la bonne réponse',
    youAnswered: 'Vous avez répondu',
    showWritingAria: "Montrer l'ordre des traits",
    listenAnswer: 'Écouter',
    showWriting: "Voir l'écriture",
    answeredWrong: (answer: string) => `Vous avez répondu « ${answer} »`,
    answeredDraw: 'Kana non reconnu (dessin)',
    typePlaceholder: 'ex. a',
    typePlaceholderWord: 'ex. sushi',
    typeAria: 'Votre réponse en rōmaji',
    typeCheck: 'Valider',
    selfCheck: 'Avais-tu ce kana ?',
    selfYes: 'Oui',
    selfNo: 'Non',
    drawAria: 'Zone de dessin pour votre réponse',
    drawClear: 'Effacer',
    drawCheck: 'Valider',
    drawProgress: (done: number, total: number) =>
      `${done} / ${total} trait${total > 1 ? 's' : ''} validé${total > 1 ? 's' : ''}`,
    drawWrongStroke: "Ce n'est pas le bon trait : réessayez (ou activez « Aide » pour voir le trait attendu).",
    drawWrongStrokeHelp: "Ce n'est pas le bon trait : suivez les pointillés.",
    drawHelp: 'Aide',
    drawHelpAria: 'Afficher les pointillés du prochain trait (le kana sera compté comme faux)',
    drawHelpPenalty: 'Aide utilisée : ce kana sera compté comme faux.',
    answeredHelp: "Dessiné avec l'aide des pointillés",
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
      wordCount: (n: number) => `${n} mot${n > 1 ? 's' : ''}`,
      noMistakes:
        'Aucune erreur à revoir. Changez de mode ou augmentez le nombre de questions pour corser le tout !',
      reviewMistakes: 'Réviser mes erreurs',
      replay: 'Rejouer',
      newSession: 'Nouvelle session',
    },
  },

  progressPage: {
    eyebrow: 'Progression · 進捗',
    title: 'Votre parcours kana & mots',
    intro:
      'Les statistiques sont calculées à partir de vos réponses aux quiz (kana et mots) et enregistrées uniquement dans ce navigateur.',
    cards: {
      discovered: 'Kana & mots découverts',
      mastered: 'Kana & mots maîtrisés',
      accuracy: 'Précision',
      answers: 'Réponses données',
      ofTotal: (total: number) => `sur ${total}`,
      accuracySub: (correct: number, attempts: number) => `${correct} / ${attempts} réponses`,
      answersSub: 'quiz terminés ou en cours',
    },
    empty: {
      title: "Aucune réponse enregistrée pour l'instant",
      body: "Lancez votre premier entraînement : les kana et les mots travaillés apparaîtront ici avec leur niveau de maîtrise.",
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
    clickHint: "Cliquez sur un kana ou un mot pour l'écouter.",
    legend: 'Légende',
    wordsHiragana: 'Mots en hiragana',
    wordsKatakana: 'Mots en katakana',
    weakTitle: 'À revoir en priorité',
    weakEmptyNoData:
      "Pas encore de données : vos kana et mots fragiles s'afficheront après quelques quiz.",
    weakEmptyGood: 'Aucun kana ni mot sous 80 % de réussite. Continuez comme ça !',
    weakAnswers: (n: number) => `${n} réponse${n > 1 ? 's' : ''}`,
    practice: "S'entraîner",
    resetTitle: 'Réinitialiser',
    resetBody:
      'Efface toutes les statistiques enregistrées dans ce navigateur (kana et mots découverts, précision, erreurs). Cette action est irréversible.',
    resetConfirm: 'Oui, tout effacer',
    resetCancel: 'Annuler',
    resetButton: 'Réinitialiser ma progression',
  },

  voice: {
    buttonAria: 'Réglages de la voix',
    buttonTitle: (name: string) => `Voix : ${name}`,
    panelAria: 'Réglages de la voix',
    title: 'Voix japonaise',
    subtitle: "Vitesse d'écoute",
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
    strokesCredit: 'Tracés :',
    licence: 'CC BY-SA 3.0',
    support: 'Soutenir le site sur Ko-fi',
    createdBy: 'Créé par',
    sourceAria: 'Code source sur GitHub',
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
    writing: 'Writing',
    practice: 'Practice',
    reading: 'Rules',
    progress: 'Progress',
    mainAria: 'Main navigation',
    homeAria: 'JPStudy — home',
    brandSub: 'Kana · かな',
    support: 'Support',
    supportAria: 'Support the site on Ko-fi',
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
    ga: { label: 'G row (voiced)', short: 'G' },
    za: { label: 'Z row (voiced)', short: 'Z' },
    da: { label: 'D row (voiced)', short: 'D' },
    ba: { label: 'B row (voiced)', short: 'B' },
    pa: { label: 'P row (semi-voiced)', short: 'P' },
    kya: { label: 'KY combinations', short: 'KY' },
    sha: { label: 'SH combinations', short: 'SH' },
    cha: { label: 'CH combinations', short: 'CH' },
    nya: { label: 'NY combinations', short: 'NY' },
    hya: { label: 'HY combinations', short: 'HY' },
    mya: { label: 'MY combinations', short: 'MY' },
    rya: { label: 'RY combinations', short: 'RY' },
    gya: { label: 'GY combinations', short: 'GY' },
    ja: { label: 'J combinations', short: 'J' },
    bya: { label: 'BY combinations', short: 'BY' },
    pya: { label: 'PY combinations', short: 'PY' },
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
      'All 46 hiragana and 46 katakana, their voiced sounds and their combinations in interactive charts: click a kana to hear it, study its stroke order and practise writing it — then check what stuck with a focused quiz.',
    ctaQuiz: 'Start a quiz',
    ctaTables: 'Browse the charts',
    factAudio: 'Japanese audio',
    factStrokes: 'Animated stroke order',
    factQuiz: 'Row-by-row quizzes',
    specimenLabel: 'Specimen',
    specimenTitle: 'The five vowels',
    specimenHint: 'Click to listen',
    scriptsLabel: 'Two scripts, two uses',
    scriptNotes: {
      hiragana:
        'Used for everyday Japanese: grammar (particles like は, が, を), verb and adjective endings, and words written without kanji. Its rounded shapes come from kanji simplified through calligraphy.',
      katakana:
        'Used for recent borrowings: loanwords (コンピューター), foreign names (アメリカ), manga sound effects and onomatopoeia (ドキドキ), and for emphasis. Its angular shapes are taken from parts of kanji.',
    },
    scriptsNote:
      'Both scripts write exactly the same 46 sounds: switching script does not change the pronunciation (あ and ア are both read “a”).',
    voicedTitle: 'Voiced sounds',
    voicedNote:
      'Two small strokes (゛, dakuten) voice the consonant — か → が — and the small circle (゜, handakuten) makes it semi-voiced: は → ぱ.',
    yoonTitle: 'Combinations (yōon)',
    yoonNote:
      'A kana from the き, し, ち, に, ひ, み, り series (or its voiced form) followed by a small ゃ, ゅ or ょ makes a single sound: き + ゃ → kya.',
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
    supportTitle: 'A free site, no ads',
    supportBody:
      "JPStudy is free and ad-free. You can support its creation by buying me a coffee on Ko-fi.",
    supportCta: 'Support on Ko-fi',
  },
  detail: {
    dialogAria: (kana: string) => `Details for the kana ${kana}`,
    alt: 'Also written',
    practice: 'Practise writing',
    yoonNoStrokes:
      'A combination (yōon) is written with two characters — for example き + ゃ — so it has no stroke order of its own: see each kana separately.',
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
    play: 'Play stroke order on loop',
    pause: 'Pause',
    replay: 'Replay stroke order',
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
    clearPad: 'Clear all',
    undoStroke: 'Erase last stroke',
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

  wordThemes: {
    animals: 'Animals',
    food: 'Food',
    nature: 'Nature',
    life: 'Everyday',
  },
  reading: {
    eyebrow: 'Reading rules · 読み方',
    title: 'Reading rules',
    intro: 'Five rules are enough to read almost any kana text. Tap an example to hear it.',
    listenHint: 'Tap an example to hear it',
    examplesAria: (kana: string) => `Listen to ${kana}`,
    rules: {
      particles: {
        title: 'Particles change sound',
        body: 'When a kana is a grammatical particle its pronunciation changes: は is read “wa”, へ is read “e” and を is read “o” (を is only used as a particle).',
      },
      sokuon: {
        title: 'Small っ: a short pause',
        body: 'A small っ before a consonant marks a short pause: the next consonant is doubled. In romaji this consonant is written twice (kitte, gakkō).',
      },
      longVowels: {
        title: 'Long vowels',
        body: 'When a vowel of the same series follows a vowel, the sound is held twice as long: お + う, お + お, え + い, う + う. In romaji this is often written â, ô, û or ei.',
      },
      n: {
        title: 'The ん',
        body: 'ん never stands alone: it forms a syllable ending in an “n” sound and takes the shape of the following consonant (m before m, b, p; n elsewhere).',
      },
      yoon: {
        title: 'Combinations (yōon)',
        body: 'A kana from the き, し, ち, に, ひ, み, り series (or its voiced form) followed by a small ゃ, ゅ or ょ makes a single sound: き + ゃ → kya. With し, ち and じ the reading changes: sha, cha, ja.',
      },
    },
  },

  practice: {
    eyebrow: 'Practice · 練習',
    categoryLabel: 'Category',
    categoryKana: 'Kana',
    categoryWords: 'Words',
    categoryWordsJp: 'ことば',
    titleWords: 'Test your words',
    introWords:
      'Pick the words and question types: read, match, listen, type the reading or write in Japanese.',
    sectionWords: 'Words to review',
    wordPoolSummary: (words: number, scripts: number) =>
      words === 0
        ? 'No word selected'
        : `${words} word${words > 1 ? 's' : ''} · ${scripts} script${scripts > 1 ? 's' : ''} · unlimited session`,
    wordPoolEmptyHint: 'Select at least one word to start.',
    wordScriptEmptyHint: 'Pick at least one script (hiragana or katakana).',
    wordModes: {
      'word-to-romaji': {
        label: 'Read a word',
        hint: 'A word appears: pick how it is read in romaji.',
        prompt: 'How is this word read?',
      },
      'romaji-to-word': {
        label: 'Find the word',
        hint: 'A word is given in romaji and played aloud: pick it in Japanese.',
        prompt: 'Which word matches this reading?',
      },
      'listen-to-word': {
        label: 'Listen to a word',
        hint: 'A word is spoken: pick the one you hear.',
        prompt: 'Which word do you hear?',
      },
      'word-to-typing': {
        label: 'Type the reading',
        hint: 'A word appears: type how it is read in romaji (e.g. sushi).',
        prompt: 'Type the reading of this word',
      },
      'romaji-to-kana-typing': {
        label: 'Write a word',
        hint: 'A word is given in romaji: build it with the kana keys (no drawing).',
        prompt: 'Write this word in Japanese',
      },
    },
    drawNeedsStrokesHint:
      'Drawing compares strokes: tick at least one basic or voiced row (combinations have no stroke order of their own).',
    keyboardHintCompose: 'Tap the kana or type with your Japanese keyboard, then check.',
    composeAria: 'Your answer in kana',
    composeEmpty: 'Tap the kana or type here',
    composeBackspace: 'Erase the last kana',
    composeClear: 'Clear all',
    composeValidate: 'Check',
    composeKeyAria: (kana: string) => `Add ${kana}`,
    wordMeaningLine: (emoji: string, meaning: string) => `${emoji} ${meaning}`,
    title: 'Test your kana',
    intro:
      'Pick the scripts, rows and question types. Every answer feeds your progress tracking.',
    sectionScript: 'Script',
    sectionRows: 'Rows to review',
    sectionMode: 'Question type',
    selectAll: 'Select all',
    selectNone: 'Clear all',
    modes: {
      'kana-to-romaji': {
        label: 'Read a kana',
        hint: 'A kana appears: pick how it is read in romaji.',
        prompt: 'How is this kana read?',
      },
      'romaji-to-kana': {
        label: 'Find the kana',
        hint: 'The sound is played: pick the matching kana.',
        prompt: 'Which kana matches this sound?',
      },
      'listen-to-kana': {
        label: 'Listen to a sound',
        hint: 'A sound is played: pick the kana you hear.',
        prompt: 'Which kana do you hear?',
      },
      'kana-to-typing': {
        label: 'Type the reading',
        hint: 'A kana appears: type its reading on the keyboard (e.g. a).',
        prompt: 'Type the reading of this kana',
      },
      'romaji-to-kana-typing': {
        label: 'Write a kana',
        hint: 'A reading appears: write the matching kana (Japanese keyboard or kana pad).',
        prompt: 'Write the kana for this reading',
      },
      'romaji-to-drawing': {
        label: 'Draw the kana',
        hint: 'A reading appears: draw the kana stroke by stroke (each stroke is checked).',
        prompt: 'Draw the kana for this reading',
      },
    } as Record<PracticeMode, { label: string; hint: string; prompt: string }>,
    noVoiceWarning:
      "No Japanese voice found on this device, so Listen mode may be silent. You can add one in your system language settings.",
    poolSummary: (kana: number) =>
      kana === 0 ? 'No kana selected' : `${kana} kana selected · endless session`,
    poolEmptyHint: 'Select at least one row to begin.',
    modesEmptyHint: 'Choose at least one question type.',
    poolReadyHint: 'The session keeps going until you press “Finish”.',
    start: 'Start training',
    quit: 'Quit',
    finish: 'Finish',
    questionNumber: (n: number) => `Question ${n}`,
    score: (n: number) => `Score ${n}`,
    reviewSession: 'Mistake review',
    keyboardHint: 'Press 1–4 to answer, Enter to continue.',
    clickHint: 'Click anywhere (or press Enter) to continue.',
    keyboardHintTyping: 'Enter to check, then Enter to continue.',
    keyboardHintDraw: 'Draw the kana in the script shown above: each stroke is checked automatically.',
    listenAria: 'Play the sound',
    goodAnswer: 'Correct!',
    correctWas: 'The right answer was',
    listenAnswerAria: 'Play the correct answer',
    youAnswered: 'You answered',
    showWritingAria: 'Show stroke order',
    listenAnswer: 'Listen',
    showWriting: 'Show writing',
    answeredWrong: (answer: string) => `You answered “${answer}”`,
    answeredDraw: 'Kana not recognised (drawing)',
    typePlaceholder: 'e.g. a',
    typePlaceholderWord: 'e.g. sushi',
    typeAria: 'Your answer in romaji',
    typeCheck: 'Check',
    selfCheck: 'Was that the right kana?',
    selfYes: 'Yes',
    selfNo: 'No',
    drawAria: 'Drawing area for your answer',
    drawClear: 'Clear',
    drawCheck: 'Check',
    drawProgress: (done: number, total: number) =>
      `${done} / ${total} stroke${total > 1 ? 's' : ''} checked`,
    drawWrongStroke: 'That is not the right stroke: try again (or turn on “Help” to see it).',
    drawWrongStrokeHelp: 'That is not the right stroke: follow the dashed line.',
    drawHelp: 'Help',
    drawHelpAria: 'Show the next stroke as dashed lines (the kana will count as wrong)',
    drawHelpPenalty: 'Help used: this kana will count as wrong.',
    answeredHelp: 'Drawn with the dashed guide',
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
      wordCount: (n: number) => `${n} word${n > 1 ? 's' : ''}`,
      noMistakes:
        'Nothing to review. Try another mode or more questions to raise the bar!',
      reviewMistakes: 'Review my mistakes',
      replay: 'Play again',
      newSession: 'New session',
    },
  },

  progressPage: {
    eyebrow: 'Progress · 進捗',
    title: 'Your kana & words progress',
    intro:
      'Stats are computed from your quiz answers (kana and words) and stored only in this browser.',
    cards: {
      discovered: 'Kana & words seen',
      mastered: 'Kana & words mastered',
      accuracy: 'Accuracy',
      answers: 'Answers given',
      ofTotal: (total: number) => `of ${total}`,
      accuracySub: (correct: number, attempts: number) => `${correct} / ${attempts} answers`,
      answersSub: 'from quizzes so far',
    },
    empty: {
      title: 'No answers recorded yet',
      body: 'Start your first quiz: the kana and words you work on will show up here with their mastery level.',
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
    clickHint: 'Click a kana or a word to hear it.',
    legend: 'Legend',
    wordsHiragana: 'Hiragana words',
    wordsKatakana: 'Katakana words',
    weakTitle: 'Review first',
    weakEmptyNoData: 'No data yet: your weak kana and words will show up after a few quizzes.',
    weakEmptyGood: 'No kana or word below 80% accuracy. Keep it up!',
    weakAnswers: (n: number) => `${n} answer${n > 1 ? 's' : ''}`,
    practice: 'Practise',
    resetTitle: 'Reset',
    resetBody:
      'Erases every stat stored in this browser (seen kana and words, accuracy, mistakes). This cannot be undone.',
    resetConfirm: 'Yes, erase everything',
    resetCancel: 'Cancel',
    resetButton: 'Reset my progress',
  },

  voice: {
    buttonAria: 'Voice settings',
    buttonTitle: (name: string) => `Voice: ${name}`,
    panelAria: 'Voice settings',
    title: 'Japanese voice',
    subtitle: 'Playback speed',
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
    strokesCredit: 'Stroke data:',
    licence: 'CC BY-SA 3.0',
    support: 'Support the site on Ko-fi',
    createdBy: 'Created by',
    sourceAria: 'Source code on GitHub',
  },
}

export const MESSAGES: Record<Lang, Messages> = { fr, en }
