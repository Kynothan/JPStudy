/**
 * Transcription rōmaji approximative de kana saisis librement (hiragana ou
 * katakana), utilisée dans les retours de réponse pour afficher la phonétique
 * de ce que l'utilisateur a écrit, même si ce n'est pas un mot connu.
 */

const SINGLE: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ゔ: 'vu',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
  ゃ: 'ya', ゅ: 'yu', ょ: 'yo', ゎ: 'wa',
}

const YOON: Record<string, string> = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo',
  しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho',
  にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo',
  みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo',
  ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja', じゅ: 'ju', じょ: 'jo',
  びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo',
}

function toHiragana(ch: string): string {
  const code = ch.charCodeAt(0)
  if (code >= 0x30a1 && code <= 0x30f6) return String.fromCharCode(code - 0x60)
  return ch
}

export function kanaToRomaji(input: string): string {
  const chars = [...input.trim()].map(toHiragana)
  let out = ''
  let i = 0
  while (i < chars.length) {
    const ch = chars[i]
    if (ch === 'っ') {
      const next = chars[i + 1]
      const pair = next ? (YOON[next + (chars[i + 2] ?? '')] ?? '') : ''
      const single = next ? (SINGLE[next] ?? '') : ''
      const cons = pair ? pair[0] : single ? single[0] : ''
      out += cons === 'c' ? 't' : cons
      i++
      continue
    }
    if (ch === 'ー') {
      const vowel = out.match(/[aeiou]$/)
      out += vowel ? vowel[0] : ''
      i++
      continue
    }
    const pair = ch + (chars[i + 1] ?? '')
    if (YOON[pair]) {
      out += YOON[pair]
      i += 2
      continue
    }
    if (SINGLE[ch]) {
      out += SINGLE[ch]
      i++
      continue
    }
    out += ch
    i++
  }
  return out
}
