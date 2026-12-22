# JPStudy — 日本語を学ぼう

[![Page GitHub](https://img.shields.io/badge/Page%20GitHub-kynothan.github.io%2FJPStudy-2ea44f?style=for-the-badge&logo=githubpages&logoColor=white)](https://kynothan.github.io/JPStudy/)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-Soutenir%20JPStudy-ff5e5b?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/kynothan)

Site web pour apprendre les **kana** japonais : les 46 **hiragana** (ひらがな) et les 46 **katakana** (カタカナ). On peut les lire, les écouter, apprendre à les écrire et s'entraîner avec des quiz.

## Fonctionnalités

- **Bilingue français / anglais et thèmes clair / sombre / système** — interface traduite (langue du navigateur détectée au premier lancement, choix mémorisé), thème « papier washi » clair, thème « encre sumi » sombre ou thème du système (suit `prefers-color-scheme` en direct). Préférences enregistrées dans le `localStorage`.
- **Pensé pour le téléphone** — barre de navigation basse façon application (icônes + libellés, masquée pendant les questions de quiz), en-tête compact sur une ligne, cibles tactiles agrandies, prise en charge de `safe-area-inset` (encoche iPhone) et aucune rangée d'onglets à faire défiler.
- **Tableaux gojūon interactifs** — hiragana et katakana, organisés en trois sections : **sons de base** (voyelles, K, S, T, N, H, M, Y, R, W, ん), **sons voisés** (dakuten が・ざ・だ・ば et handakuten ぱ) et **combinaisons yōon** (きゃ・しゃ・ちゃ… : 104 kana par écriture, 208 au total). Clic sur un kana → fiche détaillée. Un encadré avant les tableaux explique la différence entre hiragana et katakana et quand chaque écriture s'utilise. Les sons voisés ont leurs tracés KanjiVG (fiche + entraînement à l'écriture) ; les combinaisons, écrites en deux caractères, ont une fiche sans ordre des traits propre.
- **Audio intégré** — le site embarque sa propre voix japonaise : les **102 sons de kana** (`public/audio/kana/*.mp3` : 46 de base partagés hiragana/katakana, 23 voisés et 33 combinaisons yōon), les **27 séries** (`public/audio/rows/*.mp3`), les **52 mots** des quiz de mots (`public/audio/words/*.mp3`, + `こんにちは` pour le test de voix) et les **14 exemples** des règles de lecture (`public/audio/examples/*.mp3`), capturés depuis la voix japonaise **« Google 日本語 »** du navigateur Chrome puis découpés et **égalisés en niveau** (référence « あ », −16,5 dBFS RMS) — 196 fichiers MP3 48 kHz, 128 kb/s, ~2,3 Mo au total. Le son est donc **identique partout et sur tous les appareils, même sans voix ni langue japonaise installée** dans le navigateur ou le système : aucune synthèse vocale du navigateur n'est utilisée (le lecteur est simplement débloqué au premier geste de l'utilisateur, puis une lecture bloquée par la politique d'autoplay est rejouée au geste suivant). Un **réglage de vitesse** (0,4× à 1,1×, par défaut 0,75× pour un kana et 0,79× pour une série) reste disponible via l'icône haut-parleur de l'en-tête.
- **Ordre des traits animé** — tracés SVG issus de [KanjiVG](https://kanjivg.tagaini.net) (CC BY-SA 3.0), joués trait par trait **en boucle** avec lecture/pause, bouton « Refaire le tracé » et navigation trait précédent / suivant.
- **Entraînement à l'écriture** — case de tracé au doigt ou à la souris (canvas) avec modèle en filigrane masquable, **effacement du dernier trait** ou de tout le tracé ; cliquer un kana dans le sélecteur joue son son. Le sélecteur propose les kana de base et les sons voisés (71 par écriture, ceux qui ont des tracés de référence).
- **Règles de lecture** — une page dédiée (`/JPStudy/reading`) qui explique en cinq fiches ce que les tableaux n'apprennent pas : particules は・へ・を, petit っ, voyelles longues, ん, combinaisons yōon. Chaque règle est illustrée par des exemples audio (わたしは, きって, おかあさん, しんぶん, りょこう…).
- **Entraînement** — session **illimitée** : les questions s'enchaînent jusqu'au bouton « Terminer » qui affiche le bilan (score, erreurs à revoir). Écritures **cumulables** (hiragana et/ou katakana, chacune avec ses propres séries à cocher), **six types de questions** cumulables également : Lire un kana (QCM), Retrouver le kana (QCM, son joué automatiquement), Écouter un son (QCM), Écrire la lecture (saisie au clavier, variantes `si`/`shi` acceptées), Écrire un kana (la lecture s'affiche, le kana se compose au clavier japonais ou avec le pavé de kana à l'écran, avec le badge HIRAGANA/KATAKANA) et Dessiner le kana. Pour ce dernier, l'écriture attendue (**Hiragana** en vermillon ou **Katakana** en bleu) est indiquée au-dessus de la lecture, et les traits tracés prennent la couleur de cette écriture (comme dans la vue Écriture et « Voir l'écriture ») ; **chaque trait est comparé au tracé de référence** (KanjiVG) : un trait correct est conservé et validé, un trait incorrect est retiré (simple message « réessayez », **aucun indice affiché**) ; le kana est validé automatiquement quand tous les traits sont reconnus. Un bouton **« Aide »** (à gauche d'« Effacer ») affiche les pointillés du prochain trait, mais le kana est alors **compté comme faux** (le dessin reste obligatoire : il faut tracer tous les traits). Le **son du kana choisi** est joué dès qu'on sélectionne une réponse (et à la validation d'une saisie clavier). Tout se passe sur la même page ; **après chaque réponse**, une **pop-up de retour** apparaît en bas de l'écran avec une marge sur chaque bord (y compris sur mobile) et un fond grisé uniforme derrière. C'est la pop-up elle-même qui change de couleur — **jade si c'est juste, vermillon si c'est faux** — avec un **sceau** animé (coche ou croix dans un anneau, façon tampon) assorti. Il montre la bonne réponse en kana + rōmaji, ce qui a été répondu, et les boutons « Écouter » / « Voir l'écriture ». On passe à la suivante par un **clic n'importe où sur l'écran** (ou Entrée), sans bouton « Suivant ». Révision des erreurs, raccourcis clavier 1–4.
- **Entraînement sur les mots** — même page `/JPStudy/practice`, catégorie **Mots** : 52 mots courants regroupés en 4 thèmes (animaux, nourriture, nature, quotidien), avec emoji et traduction FR/EN — **28 mots réellement écrits en hiragana** (ねこ, すし, やま, みず, おちゃ, ごはん, ください…) et **24 mots réellement écrits en katakana** (emprunts lexicalisés : パン, コーヒー, パンダ, ケーキ…), chaque mot n'apparaissant que dans son écriture réelle (pas de conversion artificielle). On choisit les écritures (hiragana, katakana ou les deux, cumulables) puis, pour chaque écriture, les mots à réviser (par thème ou un par un, comme les séries de kana) — on peut donc cumuler des mots hiragana et des mots katakana. Sélectionner un mot dans la liste joue son audio. Les réponses sur les mots alimentent la progression au même titre que les kana. Les questions affichent un badge de l'écriture et le clavier de composition s'adapte (hiragana ou katakana, avec les kana voisés et le ー en katakana). Cinq types de questions : **Lire un mot** (QCM rōmaji), **Retrouver un mot** (lecture + son → choisir le mot en japonais), **Écouter un mot** (QCM), **Écrire la lecture** (saisie du rōmaji, variante proche affichée en feedback) et le mode inverse **Écrire un mot** : le mot est donné en rōmaji (ex. sushi) et se compose **soit directement au clavier** (champ de saisie avec clavier japonais/IME du téléphone ou de l'ordinateur — la composition IME n'est pas validée par erreur avec Entrée), **soit avec le pavé de kana à l'écran** (kana de base, voisés et petits ゃゅょ・ャュョ, ー en katakana ; effacer le dernier kana, tout effacer, valider) — pas de dessin pour les mots. En cas d'erreur, la pop-up affiche la phonétique (rōmaji) de la réponse saisie, même si ce n'est pas un mot connu. Le bilan liste les mots à revoir avec leur sens ; les mots répondus sont enregistrés dans la progression (découverts / maîtrisés) sans toucher aux statistiques des kana.
- **Progression** — statistiques par kana et par mot (découvert, en cours, en bonne voie, maîtrisé — 208 kana : base, voisés et combinaisons, et 52 mots : 28 hiragana + 24 katakana), tuiles de maîtrise cliquables pour réécouter, précision globale, liste « À revoir » mêlant kana et mots, réinitialisation. Tout est stocké dans le `localStorage` du navigateur.

## Stack technique

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite 8](https://vite.dev)
- [Tailwind CSS 4](https://tailwindcss.com) — jetons de thème sémantiques (`--paper`, `--ink`, `--shu`, `--ai`…) déclarés par thème puis exposés via `@theme inline`
- i18n et thème maison, sans dépendance : contextes React (`src/i18n`, `src/theme`), dictionnaires typés FR/EN, persistance `localStorage`
- `react-router` non utilisé : la navigation repose sur l'API History (`/JPStudy/`, `/JPStudy/writing`, `/JPStudy/practice`, `/JPStudy/reading`, `/JPStudy/progress`) avec `pushState`/`popstate`. Comme GitHub Pages n'a pas de réécriture serveur, le build copie `index.html` en `404.html` (plugin Vite) pour que les liens directs et les rechargements chargent l'application ; les anciens liens (`#/quiz`, `#/ecriture`, `#/progression`, `/JPStudy/ecriture`…) sont redirigés automatiquement.

## Direction artistique

Interface de type « carnet d'étude japonais » : fond papier à grain discret, encre chaude, typographie **Shippori Mincho** pour les titres et les grands kana, voyelles à macron des titres en serif rendues avec la lettre de base (Shippori Mincho, qui n'a pas les glyphes ū/ō) et un macron dessiné en CSS (composant `MacronText`), **IBM Plex Sans** pour le texte, **Zen Kaku Gothic New** pour les kana des tableaux. Accents vermillon (朱, hiragana) et indigo (藍, katakana) ; grilles à filets fins façon table d'imprimerie ; coins peu arrondis, pas de dégradés ni de cartes en verre.

## Développement

```bash
npm install
npm run dev        # serveur local avec HMR
npm run build      # vérification TypeScript + build de production dans dist/
npm run preview    # prévisualiser le build
npm run typecheck  # vérification TypeScript seule
```

Le build utilise `base: '/JPStudy/'` dans `vite.config.ts` pour être servi depuis `https://kynothan.github.io/JPStudy/`.

## Déploiement (GitHub Pages)

Le workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) construit et déploie le site **à chaque push sur `main`** (et manuellement via l'onglet *Actions*).

Étapes à faire une seule fois sur GitHub :

1. **Settings → Pages → Build and deployment → Source** : choisir **GitHub Actions**.
2. Pousser sur `main` : le site est publié sur https://kynothan.github.io/JPStudy/ à la fin du job `deploy`.

Si le dépôt est renommé, adapter `base` dans `vite.config.ts`.

## Structure du projet

```
src/
  App.tsx                 # coquille + navigation (History API) + état de la progression
  routes.ts               # définition des onglets
  i18n/
    messages.ts           # dictionnaires FR et EN typés (type Messages)
    I18nContext.tsx       # provider + hook useI18n, <html lang>, title/meta
  theme/
    ThemeContext.tsx      # clair / sombre / système, data-theme, écoute prefers-color-scheme
  data/
    kana.ts               # 104 kana par écriture (base, voisés, combinaisons), séries, rōmaji alternatifs
    words.ts              # 52 mots réels (28 hiragana + 24 katakana), rōmaji, sens FR/EN, emoji, thèmes
    reading.ts            # exemples des règles de lecture
    strokes.json          # tracés d'ordre des traits (KanjiVG, base + sons voisés)
    strokes.ts            # accès typé aux tracés
  lib/
    audio.ts              # lecture des mp3 intégrés (voix unique, sans synthèse vocale)
    progress.ts           # statistiques par kana (localStorage)
    practice.ts           # génération des questions kana/mots et des distracteurs
  components/
    Header.tsx, Footer.tsx, VoiceSettings.tsx, BottomNav.tsx
    StrokePlayer.tsx      # animation de l'ordre des traits
    WritingPad.tsx        # canvas de tracé libre
    KanaDetail.tsx        # fiche kana (audio, tracé, entraînement)
    ui.tsx, Icons.tsx
  pages/
    KanaPage.tsx          # tableaux gojūon
    WritingPage.tsx       # entraînement à l'écriture
    ReadingPage.tsx       # règles de lecture illustrées
    PracticePage.tsx      # entraînement : config + questions + résultats
    ProgressPage.tsx      # tableau de bord de progression
```

## Crédits

- Tracés d'ordre des traits : [KanjiVG](https://kanjivg.tagaini.net) — © Ulrich Apel, licence [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- Prononciation audio : fichiers MP3 capturés depuis la voix « Google 日本語 » de Chrome (synthèse vocale du navigateur), hébergés avec le site dans `public/audio/`.
- - Polices : [Shippori Mincho](https://fonts.google.com/specimen/Shippori+Mincho), [IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans) et [Zen Kaku Gothic New](https://fonts.google.com/specimen/Zen+Kaku+Gothic+New) (Google Fonts).
