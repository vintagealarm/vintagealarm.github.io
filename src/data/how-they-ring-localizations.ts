export type HowTheyRingLocale = 'ja' | 'en' | 'de';

export const howTheyRingLocalizations = {
  ja: {
    htmlLang: 'ja',
    ogLocale: 'ja_JP',
    path: 'how-they-ring/',
    title: 'HOW THEY RING｜音で見る、アラーム腕時計｜VINTAGE ALARM',
    description: '機械式アラーム腕時計を、実機の音とGONG・CASEBACKの鳴らし方から見る。',
    mastLabel: '鳴らし方',
    hero: ['音で見る、', 'アラーム腕時計。'],
    selectAria: '鳴動方式を選ぶ',
    categorySub: { gong: 'ゴング', caseback: 'ケースバック' },
    typeSeparator: '／',
    action: { gong: '輪状の音バネを叩く', caseback: 'ケースバックを共鳴させて鳴らす' },
    figureLabel: { '01': '輪状の音バネを叩く', '02': '振動板型', '03': 'ピン伝達型', '04': 'BELL-BASE型' },
    evidence: {
      '01': 'Cal.980は、ムーブメントに固定された音バネをハンマーが打撃する。',
      '02': 'ハンマーが、振動板（membrane）に設けられたピンを打撃する。',
      '03': '量産型J89は、ハンマーがピンを打撃し、その振動を底部のベルへ伝えて鳴らす。',
      '04': 'Cal.1241は、ハンマーがベル（Glocke）を打撃する。'
    },
    evidenceSummary: '機構図の根拠・資料を見る',
    sourcePrefix: '出典：',
    evidenceNote: 'GONG / CASEBACKと各型名は、ハンマーの打撃先と発音構造をもとにしたVINTAGE ALARMでの整理です。',
    compare: '複数の音源は同時再生できます',
    detail: '写真から個体詳細へ',
    detailsAria: (brand: string, model: string) => `${brand} ${model} のOWNER'S NOTEへ`,
    specimenAlt: (brand: string, model: string) => `${brand} ${model} 掲載個体`,
    audioPending: 'AUDIO / 音源',
    recordingLine: 'iPhone 16 / 約20 cm / audio file unprocessed',
    recordingNote: '※録音音量は実環境での絶対的な音量を示すものではありません。',
    signalNote: '録音には機械の作動音が入ります。',
    recordingLabel: (label: string) => label
  },
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    path: 'en/how-they-ring/',
    title: 'HOW THEY RING | Mechanical Alarm Wristwatch Sounds | VINTAGE ALARM',
    description: 'Hear real mechanical alarm wristwatches and see how GONG and CASEBACK systems produce their sound.',
    mastLabel: 'HOW THEY RING',
    hero: ['Alarm wristwatches,', 'seen through sound.'],
    selectAria: 'Choose a ringing system',
    categorySub: { gong: 'Gong', caseback: 'Caseback' },
    typeSeparator: ' / ',
    action: { gong: 'Strikes a ring-shaped sound spring', caseback: 'Makes the caseback resonate to produce sound' },
    figureLabel: { '01': 'Strikes a ring-shaped sound spring', '02': 'Vibrating-membrane type', '03': 'Pin-transmission type', '04': 'BELL-BASE type' },
    evidence: {
      '01': 'On Cal. 980, the hammer strikes a sound spring fixed to the movement.',
      '02': 'The hammer strikes a pin mounted on the vibrating membrane.',
      '03': 'In the production J89, the hammer strikes a pin, transmitting the impact to the bell built into the bottom.',
      '04': 'On Cal. 1241, the hammer strikes the bell (Glocke).'
    },
    evidenceSummary: 'View the evidence and sources for these mechanism diagrams',
    sourcePrefix: 'Source: ',
    evidenceNote: 'GONG / CASEBACK and the individual type names are VINTAGE ALARM classifications based on what the hammer strikes and how the sound-producing structure is built.',
    compare: 'Multiple recordings can be played at the same time',
    detail: 'Open the watch details from the photograph',
    detailsAria: (brand: string, model: string) => `Open details for ${brand} ${model}`,
    specimenAlt: (brand: string, model: string) => `${brand} ${model} specimen`,
    audioPending: 'AUDIO / pending',
    signalNote: 'You can hear the mechanism in this recording.',
    recordingLine: 'iPhone 16 / approx. 20 cm / audio file unprocessed',
    recordingNote: 'Recorded volume does not represent absolute loudness in a real environment.',
    recordingLabel: (label: string) =>
      label === 'WECKER / 音あり' ? 'WECKER / SOUND'
      : label === 'SIGNAL / 振動のみ（静音）' ? 'SIGNAL / Vibration only (quiet mode)'
      : label === 'シチズンアラーム' ? 'Citizen Alarm'
      : label === 'Basis alarm（BFG90)' ? 'Basis Alarm (BFG 90)'
      : label
  },
  de: {
    htmlLang: 'de',
    ogLocale: 'de_DE',
    path: 'de/how-they-ring/',
    title: 'HOW THEY RING | Klang mechanischer Wecker-Armbanduhren | VINTAGE ALARM',
    description: 'Mechanische Wecker-Armbanduhren hören und sehen, wie GONG- und CASEBACK-Konstruktionen ihren Klang erzeugen.',
    mastLabel: 'KLANGWEISE',
    hero: ['Wecker-Armbanduhren,', 'durch ihren Klang betrachtet.'],
    selectAria: 'Klangsystem auswählen',
    categorySub: { gong: 'Gong', caseback: 'Gehäuseboden' },
    typeSeparator: ' / ',
    action: { gong: 'Schlägt eine ringförmige Tonfeder an', caseback: 'Bringt den Gehäuseboden zum Mitschwingen' },
    figureLabel: { '01': 'Schlägt eine ringförmige Tonfeder an', '02': 'Membran-Typ', '03': 'Stiftübertragung', '04': 'BELL-BASE-Typ' },
    evidence: {
      '01': 'Beim Cal. 980 schlägt der Hammer auf eine am Werk befestigte Tonfeder.',
      '02': 'Der Hammer schlägt auf einen Stift an der schwingenden Membran.',
      '03': 'Beim Serien-J89 schlägt der Hammer auf einen Stift; der Stoß wird auf die im Boden eingebaute Glocke übertragen.',
      '04': 'Beim Cal. 1241 schlägt der Hammer auf die Glocke.'
    },
    evidenceSummary: 'Belege und Quellen zu den Mechanikabbildungen anzeigen',
    sourcePrefix: 'Quelle: ',
    evidenceNote: 'GONG / CASEBACK und die einzelnen Typbezeichnungen sind eine Einordnung von VINTAGE ALARM nach dem Anschlagpunkt des Hammers und der klangerzeugenden Konstruktion.',
    compare: 'Mehrere Aufnahmen können gleichzeitig abgespielt werden',
    detail: 'Über das Foto zur Detailseite der Uhr',
    detailsAria: (brand: string, model: string) => `Details zu ${brand} ${model} öffnen`,
    specimenAlt: (brand: string, model: string) => `Gezeigtes Exemplar: ${brand} ${model}`,
    audioPending: 'AUDIO / ausstehend',
    signalNote: 'In der Aufnahme ist die Mechanik zu hören.',
    recordingLine: 'iPhone 16 / ca. 20 cm / Audiodatei unbearbeitet',
    recordingNote: 'Die Aufnahme-Lautstärke zeigt nicht die absolute Lautstärke in einer realen Umgebung.',
    recordingLabel: (label: string) =>
      label === 'WECKER / 音あり' ? 'WECKER / TON'
      : label === 'SIGNAL / 振動のみ（静音）' ? 'SIGNAL / Nur Vibration (Leisemodus)'
      : label === 'シチズンアラーム' ? 'Citizen Alarm'
      : label === 'Basis alarm（BFG90)' ? 'Basis Alarm (BFG 90)'
      : label
  }
} as const;
