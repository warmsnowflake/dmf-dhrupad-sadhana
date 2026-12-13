/**
 * Dhrupad Pakhawaj Taal & Layakari Sequencer Model
 * Covers Chautaal (12), Dhamar (14), Sooltaal (10), Tivra (7), and Sadra (10).
 */

export type PakhawajBol =
  | 'Dha'
  | 'Din'
  | 'Dhi'
  | 'Ta'
  | 'Na'
  | 'Ti'
  | 'Ka'
  | 'Ga'
  | 'KiTa'
  | 'TiTa'
  | 'KaTa'
  | 'GaDi'
  | 'GaNa'
  | '-';

export type VibhagMarker = 'X' | '0' | '1' | '2' | '3' | '4' | '';

export type AtomicStroke = 'BASS_OPEN' | 'BASS_GA' | 'DAYAN_TA' | 'DAYAN_DIN' | 'CLOSED';

export interface SubStrokeEvent {
  offsetFraction: number; // 0.0 for on-beat, 0.5 for split-matra second half
  strokes: AtomicStroke[];
  velocityScale: number;
}

export interface TaalDefinition {
  id: string;
  name: string;
  matras: number;
  vibhagGrouping: string;
  signs: VibhagMarker[];
  bols: PakhawajBol[];
  description: string;
}

export type LayakariMultiplier = 1 | 2 | 3 | 4;

export const PAKHAWAJ_TAALS: TaalDefinition[] = [
  {
    id: 'chautaal',
    name: 'Chautaal',
    matras: 12,
    vibhagGrouping: '2+2+2+2+2+2',
    signs: ['X', '', '0', '', '2', '', '0', '', '3', '', '4', ''],
    bols: ['Dha', 'Dha', 'Din', 'Ta', 'KiTa', 'Dha', 'Din', 'Ta', 'TiTa', 'KaTa', 'GaDi', 'GaNa'],
    description: 'Primary 12-matra Dhrupad taal with 4 Taalis and 2 Khaalis.',
  },
  {
    id: 'dhamar',
    name: 'Dhamar Taal',
    matras: 14,
    vibhagGrouping: '5+2+3+4',
    signs: ['X', '', '', '', '', '2', '', '0', '', '', '3', '', '', ''],
    bols: ['Ka', 'Dhi', 'Ta', 'Dhi', 'Ta', 'Dha', '-', 'Ga', 'Ti', 'Ta', 'Ti', 'Ta', 'Ta', '-'],
    description: 'Asymmetric 14-matra Hori/Dhamar taal foundational for Upaj and Layakari.',
  },
  {
    id: 'sooltaal',
    name: 'Sooltaal',
    matras: 10,
    vibhagGrouping: '2+2+2+2+2',
    signs: ['X', '', '0', '', '2', '', '3', '', '0', ''],
    bols: ['Dha', 'Dha', 'Din', 'Ta', 'KiTa', 'Dha', 'TiTa', 'KaTa', 'GaDi', 'GaNa'],
    description: 'Energetic 10-matra Dhrupad taal widely sung in Madhya and Drut compositions.',
  },
  {
    id: 'tivra',
    name: 'Tivra Taal',
    matras: 7,
    vibhagGrouping: '3+2+2',
    signs: ['X', '', '', '2', '', '3', ''],
    bols: ['Dha', 'Din', 'Ta', 'TiTa', 'KaTa', 'GaDi', 'GaNa'],
    description: 'Compact 7-matra Pakhawaj taal with continuous Taali drive (no Khaali).',
  },
  {
    id: 'sadra',
    name: 'Sadra (Jhaptal)',
    matras: 10,
    vibhagGrouping: '2+3+2+3',
    signs: ['X', '', '2', '', '', '0', '', '3', '', ''],
    bols: ['Dhi', 'Na', 'Dhi', 'Dhi', 'Na', 'Ti', 'Na', 'Dhi', 'Dhi', 'Na'],
    description: 'Graceful 10-matra Sadra style composition cycle in Dhrupad.',
  },
  {
    id: 'aditaal16',
    name: 'Pakhawaj Adi Taal (16)',
    matras: 16,
    vibhagGrouping: '4+4+4+4',
    signs: ['X', '', '', '', '2', '', '', '', '0', '', '', '', '3', '', '', ''],
    bols: [
      'Dha', 'Din', 'Ta', 'Dha',
      'Dha', 'Din', 'Ta', 'Dha',
      'TiTa', 'KaTa', 'Ta', 'Ka',
      'TiTa', 'KaTa', 'GaDi', 'GaNa',
    ],
    description: '16-matra (4+4+4+4) Pakhawaj Chaturashra cycle synchronized with 16-beat Narayan/Hari Chhands.',
  },
  {
    id: 'teentaal16',
    name: 'Teentaal / Tritaal (16)',
    matras: 16,
    vibhagGrouping: '4+4+4+4',
    signs: ['X', '', '', '', '2', '', '', '', '0', '', '', '', '3', '', '', ''],
    bols: [
      'Dha', 'Dhi', 'Dhi', 'Dha',
      'Dha', 'Dhi', 'Dhi', 'Dha',
      'Dha', 'Ti', 'Ti', 'Ta',
      'TiTa', 'Dhi', 'Dhi', 'Dha',
    ],
    description: 'Classic symmetric 16-matra (4+4+4+4) cycle with Khaali on matra 9 for 16-beat Chhand practice.',
  },
];

/**
 * Expands a traditional Pakhawaj bol into timed atomic membrane strokes within one matra.
 */
export function expandPakhawajBol(bol: PakhawajBol, isSam = false): SubStrokeEvent[] {
  const v = isSam ? 1.15 : 0.92;
  switch (bol) {
    case 'Dha':
      return [{ offsetFraction: 0, strokes: ['BASS_OPEN', 'DAYAN_TA'], velocityScale: v }];
    case 'Din':
    case 'Dhi':
      return [{ offsetFraction: 0, strokes: ['BASS_OPEN', 'DAYAN_DIN'], velocityScale: v * 0.95 }];
    case 'Ta':
    case 'Na':
      return [{ offsetFraction: 0, strokes: ['DAYAN_TA'], velocityScale: v }];
    case 'Ti':
    case 'Ka':
      return [{ offsetFraction: 0, strokes: ['CLOSED'], velocityScale: v * 0.9 }];
    case 'Ga':
      return [{ offsetFraction: 0, strokes: ['BASS_GA'], velocityScale: v }];
    case 'KiTa':
    case 'TiTa':
    case 'KaTa':
      return [
        { offsetFraction: 0, strokes: ['CLOSED'], velocityScale: v * 0.85 },
        { offsetFraction: 0.5, strokes: ['DAYAN_TA'], velocityScale: v * 0.82 },
      ];
    case 'GaDi':
      return [
        { offsetFraction: 0, strokes: ['BASS_GA'], velocityScale: v },
        { offsetFraction: 0.5, strokes: ['CLOSED'], velocityScale: v * 0.88 },
      ];
    case 'GaNa':
      return [
        { offsetFraction: 0, strokes: ['BASS_GA'], velocityScale: v * 0.95 },
        { offsetFraction: 0.5, strokes: ['DAYAN_TA'], velocityScale: v },
      ];
    case '-':
    default:
      return [];
  }
}

export function classifyLayaName(bpm: number): 'Ati-Vilambit' | 'Vilambit' | 'Madhya' | 'Drut' {
  if (bpm < 44) return 'Ati-Vilambit';
  if (bpm < 68) return 'Vilambit';
  if (bpm < 120) return 'Madhya';
  return 'Drut';
}
