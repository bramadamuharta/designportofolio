/** The hand at the end of the page: warmed by holding a button, or by one tap on it. */
export interface Hold {
  phase: 'cold' | 'warming' | 'warm' | 'cooling';
  held: boolean;
}
/**
 * `tap` is a release so soon that nobody was holding; `hot` and `cold` come from the
 * picture once it has got there; `rest` is its warmth having been looked at long enough.
 */
export type HoldEvent = 'press' | 'release' | 'tap' | 'hot' | 'cold' | 'rest';

export const idle: Hold = { phase: 'cold', held: false };

export function hold(state: Hold, event: HoldEvent): Hold {
  const { phase, held } = state;
  switch (event) {
    case 'press':
      return { phase: phase === 'warm' ? 'warm' : 'warming', held: true };
    case 'release':
      return { phase: phase === 'warming' ? 'cooling' : phase, held: false };
    case 'tap':
      return { phase, held: false };
    case 'hot':
      return phase === 'warming' ? { phase: 'warm', held } : state;
    case 'rest':
      return phase === 'warm' && !held ? { phase: 'cooling', held } : state;
    case 'cold':
      return phase === 'cooling' ? idle : state;
  }
}
