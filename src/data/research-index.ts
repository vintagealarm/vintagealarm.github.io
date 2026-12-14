// This index links to published studies only, not the watch drafts in research-settings.json.
import cyma from './cyma-chronometre-research.json';

const count = cyma.observed.specimens.length;

export const studies = [
  {
    id: 'cyma', name: 'CYMA TIME-O-VOX', watch: 'cyma-time-o-vox/', chapter: 'chronometre/',
    photo: '/images/cyma-time-o-vox/gallery/cyma-front.jpg',
    ja: {
      subject: 'クロノメーター', zoom: '表記を拡大',
      alt: '18金のTime-O-Vox。文字盤のCYMAの下にCHRONOMETREと記されている。',
      title: 'クロノメーターの印はどこに？',
      lead: ['文字盤には', '「CHRONOMETRE」。', count + '件の観測記録を', 'もとに、', '文字盤の表記と', 'ムーブメントの', '調整刻印を', '見比べる。']
    },
    en: {
      subject: 'Chronometers', zoom: 'Zoom in on the lettering',
      alt: 'The dial of this 18K gold Time-O-Vox reads CHRONOMETRE just below CYMA.',
      title: 'What marks a watch as a chronometer?',
      lead: ['The dial reads “CHRONOMETRE”. Does the inscription match the adjustment marks on the movement? A look at ' + count + ' records.']
    },
    de: {
      subject: 'Chronometer', zoom: 'Schriftzug vergrößern',
      alt: 'Time-O-Vox aus 18-karätigem Gold mit dem Schriftzug CHRONOMETRE unter dem Namen CYMA.',
      title: 'Woran erkennt man ein Chronometer?',
      lead: ['Auf dem Zifferblatt steht „CHRONOMETRE“. Was verraten die Gravuren auf dem Werk über die Regulierung? ' + count + ' Beispiele im Vergleich.']
    }
  },
  {
    id: 'arsa', name: 'ARSA BLIND ALARM', watch: 'arsa-blind-alarm/', chapter: 'tactile-dials/',
    photo: '/images/IMG_3117-1.jpeg',
    ja: {
      subject: '触読腕時計', zoom: '12時を拡大',
      alt: 'ARSA Blind Alarm。12時には縦に三つの点があり、アラーム針の先端には格子がある。',
      title: '三本の針をどう読み分ける？',
      lead: ['12時に縦に並ぶ', '三つの点と、', 'アラーム針の', '先の格子。', '指で時刻を', '読むための工夫を、', 'ほかの触読腕時計と', '見比べる。']
    },
    en: {
      subject: 'Tactile watches', zoom: 'Zoom in on 12 o’clock',
      alt: 'ARSA Blind Alarm with three dots in a vertical row at 12 and a crosshatched tip on the alarm hand.',
      title: 'How do you tell three hands apart by touch?',
      lead: ['Three raised dots mark 12 o’clock. A crosshatched tip sets the alarm hand apart. How do other tactile watches guide the fingertips?']
    },
    de: {
      subject: 'Tastuhren', zoom: 'Zwölf vergrößern',
      alt: 'ARSA Blind Alarm mit drei Punkten übereinander bei zwölf Uhr und einem Gittermuster an der Spitze des Weckzeigers.',
      title: 'Wie lassen sich drei Zeiger ertasten und unterscheiden?',
      lead: ['Drei Punkte übereinander bei der Zwölf, ein Gittermuster an der Spitze des Weckzeigers. Welche Tastzeichen finden sich bei anderen Uhren?']
    }
  }
] as const;

export const editions = {
  ja: {
    prefix: '/', label: '日本語', locale: 'ja_JP', subtitle: '別録',
    description: 'CYMA Time-O-Voxのクロノメーター表記と調整刻印、ARSA Blind Alarmをはじめとする触読腕時計の目盛りと針。二つの別録を読む。',
    read: '別録を読む', watch: '本編へ', reset: '全体に戻す', sources: '資料・出典', photos: '写真'
  },
  en: {
    prefix: '/en/', label: 'EN', locale: 'en_US', subtitle: 'Studies',
    description: 'Compare the dial inscriptions and movement markings on the CYMA Time-O-Vox, then explore the hands and hour markers on the ARSA Blind Alarm and other tactile watches.',
    read: 'Read the study', watch: 'Main article', reset: 'Show full photo', sources: 'Sources', photos: 'Photos'
  },
  de: {
    prefix: '/de/', label: 'DE', locale: 'de_DE', subtitle: 'Studien',
    description: 'Der Chronometerschriftzug und die Werkgravuren der CYMA Time-O-Vox sowie die Zeiger und Stundenmarkierungen der ARSA Blind Alarm und anderer Tastuhren im Vergleich.',
    read: 'Studie lesen', watch: 'Zum Hauptartikel', reset: 'Ganzes Foto', sources: 'Quellen', photos: 'Fotos'
  }
} as const;
