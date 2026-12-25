import type { ShotKey } from '@/content/explorations/speed';
import { arc, type Point } from './ribbon';

/**
 * Where the shuttle flies, on a wide page (1440 across, the Figma frame) and on a tall
 * one (390 across, for phones and tablets). Everything is in the page's own units, from
 * its top left corner; `speed.css` places the pictures and the words in the same ones.
 */
export type Piece = {
  /** The stretch of the ribbon, counted in its points. */
  from: number;
  to: number;
  /** Behind the pictures, or in front of them. */
  layer: 'behind' | 'front';
  color: 'flame' | 'white';
  /** Drawn only above, or only below, this depth: the ribbon changes colour there. */
  above?: number;
  below?: number;
};

/** Where the shuttle comes to rest: its middle, and how large it is there. */
export type Rest = { x: number; y: number; size: number };

export type Flight = { points: readonly Point[]; pieces: readonly Piece[] };

export type Layout = {
  width: number;
  height: number;
  /** The shuttle's size in the air. */
  shuttle: number;
  /** How far the hero's ribbon is drawn when the page opens, counted in its points. */
  opening: number;
  flights: { hero: Flight; page: Flight };
  shots: Record<ShotKey, { points: readonly Point[]; rest: Rest }>;
  landing: Rest;
};

const piece = (
  from: number,
  to: number,
  layer: Piece['layer'] = 'behind',
  more: Partial<Piece> = {},
): Piece => ({ from, to, layer, color: 'flame', ...more });

const wide: Layout = {
  width: 1440,
  height: 7030,
  shuttle: 104,
  opening: 11.7,
  flights: {
    hero: {
      points: [
        [24, 474, 1],
        [230, 420, 9],
        [520, 330, 18],
        [820, 268, 24],
        [1090, 330, 26],
        [1310, 430, 26],
        [1412, 520, 24],
        [1330, 604, 24],
        [1130, 574, 28],
        [960, 532, 30],
        [826, 556, 30],
        [850, 690, 30],
        [1000, 806, 28],
        [1230, 846, 24],
        [1350, 940, 22],
        [1374, 1040, 20],
        [1300, 1210, 14],
      ],
      pieces: [piece(0, 6), piece(6, 10, 'front'), piece(10, 16)],
    },
    page: {
      points: [
        [190, 2470, 2],
        [330, 2630, 12],
        [560, 2680, 20],
        [800, 2630, 26],
        [1000, 2676, 26],
        [1240, 2760, 26],
        [1392, 2890, 26],
        [1330, 3070, 28],
        [1040, 3090, 30],
        [700, 3250, 32],
        [380, 3430, 32],
        [160, 3610, 30],
        [230, 3760, 28],
        [560, 3820, 28],
        [900, 3730, 28],
        [1210, 3690, 28],
        [1396, 3840, 28],
        [1340, 4070, 28],
        [1200, 4270, 28],
        [1170, 4430, 28],
        [1236, 4660, 28],
        [1130, 4930, 30],
        [800, 5020, 30],
        [690, 5230, 30],
        [770, 5530, 30],
        [720, 5830, 28],
        [690, 6030, 28],
        [860, 6220, 28],
        [1180, 6230, 28],
        [1330, 6360, 26],
        [1200, 6510, 24],
      ],
      pieces: [
        piece(0, 6, 'behind', { color: 'white', above: 2730 }),
        piece(4, 30, 'behind', { below: 2730 }),
      ],
    },
  },
  shots: {
    smash: {
      points: [
        [1300, 1210, 14],
        [1000, 1332, 22],
        [640, 1476, 28],
        [420, 1560, 24],
      ],
      rest: { x: 374, y: 1525, size: 220 },
    },
    clear: {
      points: arc([1300, 1210], [1140, 810], [620, 830], [180, 1530], [14, 26, 24]),
      rest: { x: 128, y: 1524, size: 220 },
    },
    drop: {
      points: arc([1300, 1210], [1080, 1120], [760, 1200], [620, 1530], [14, 24, 22]),
      rest: { x: 578, y: 1524, size: 200 },
    },
    drive: {
      points: arc([1300, 1210], [1000, 1290], [500, 1330], [190, 1376], [14, 26, 24]),
      rest: { x: 124, y: 1392, size: 200 },
    },
  },
  landing: { x: 1065, y: 6474, size: 330 },
};

const tall: Layout = {
  width: 390,
  height: 6440,
  shuttle: 52,
  opening: 11.6,
  flights: {
    hero: {
      points: [
        [6, 236, 1],
        [60, 210, 5],
        [113, 180, 8],
        [227, 206, 10],
        [321, 248, 10],
        [364, 286, 10],
        [329, 322, 10],
        [245, 309, 12],
        [173, 291, 13],
        [116, 302, 13],
        [126, 358, 13],
        [190, 408, 12],
        [306, 426, 11],
        [368, 486, 10],
        [377, 600, 9],
        [376, 760, 9],
        [377, 920, 9],
        [344, 1090, 6],
      ],
      pieces: [piece(0, 5), piece(5, 9, 'front'), piece(9, 17)],
    },
    page: {
      points: [
        [71, 1906, 1],
        [116, 1972, 6],
        [220, 2004, 9],
        [330, 2012, 10],
        [374, 2080, 10],
        [378, 2200, 9],
        [377, 2330, 9],
        [368, 2420, 10],
        [310, 2540, 12],
        [200, 2650, 13],
        [60, 2742, 12],
        [9, 2820, 9],
        [9, 2900, 9],
        [60, 2980, 12],
        [200, 3070, 13],
        [340, 3130, 12],
        [377, 3230, 10],
        [372, 3330, 10],
        [310, 3460, 12],
        [285, 3640, 13],
        [290, 3830, 12],
        [350, 3960, 12],
        [376, 4090, 10],
        [377, 4250, 9],
        [377, 4430, 9],
        [377, 4620, 9],
        [376, 4800, 9],
        [374, 4930, 10],
        [320, 5030, 12],
        [180, 5080, 13],
        [60, 5140, 12],
        [12, 5240, 10],
        [12, 5400, 9],
        [12, 5560, 9],
        [14, 5694, 10],
        [90, 5762, 12],
        [240, 5768, 13],
        [350, 5812, 11],
        [377, 5900, 10],
        [372, 6010, 10],
        [346, 6070, 10],
      ],
      pieces: [
        piece(0, 7, 'behind', { color: 'white', above: 2370 }),
        piece(6, 40, 'behind', { below: 2370 }),
      ],
    },
  },
  shots: {
    smash: {
      points: [
        [344, 1090, 6],
        [250, 1160, 9],
        [150, 1236, 11],
        [96, 1276, 10],
      ],
      rest: { x: 76, y: 1272, size: 92 },
    },
    clear: {
      points: arc([344, 1090], [300, 1004], [160, 1000], [60, 1278], [6, 11, 10]),
      rest: { x: 48, y: 1272, size: 88 },
    },
    drop: {
      points: arc([344, 1090], [290, 1040], [200, 1060], [164, 1280], [6, 11, 10]),
      rest: { x: 148, y: 1274, size: 84 },
    },
    drive: {
      points: arc([344, 1090], [250, 1130], [150, 1146], [72, 1160], [6, 11, 10]),
      rest: { x: 52, y: 1168, size: 84 },
    },
  },
  landing: { x: 300, y: 6106, size: 136 },
};

export const layouts = { wide, tall };
