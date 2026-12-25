/**
 * What the visitor's hand leaves on a picture: a small grid of warmth that spreads to its
 * neighbours and cools. One cell is some ten pixels; the picture's shader smooths it.
 */
export interface Field {
  cols: number;
  rows: number;
  heat: Float32Array;
  /** What the next step is worked out in. */
  spare: Float32Array;
}

/** The time in which warmth falls to about a third, ms. */
const LASTING = 1500;
/** What cools away whatever is left, a second. */
const DRAUGHT = 0.06;
/** How much of the difference to its neighbours a cell gives up in a sixtieth of a second. */
const SPREAD = 0.1;
/** Colder than this is cold. */
const COLD = 0.012;

export const makeField = (cols: number, rows: number): Field => ({
  cols,
  rows,
  heat: new Float32Array(cols * rows),
  spare: new Float32Array(cols * rows),
});

/** Warms round (x, y), in cells: `heat` in the middle, nothing from `radius` on. */
export function touch(field: Field, x: number, y: number, radius: number, heat: number) {
  const { cols, rows } = field;
  for (let j = Math.max(0, Math.floor(y - radius)); j < Math.min(rows, y + radius); j++)
    for (let i = Math.max(0, Math.floor(x - radius)); i < Math.min(cols, x + radius); i++) {
      const far = Math.hypot(i + 0.5 - x, j + 0.5 - y) / radius;
      if (far >= 1) continue;
      const at = j * cols + i;
      field.heat[at] = Math.max(field.heat[at]!, heat * (1 - far * far) ** 2);
    }
}

/** Lets `ms` go by. Returns the warmth of the hottest cell, 0 once all has gone cold. */
export function cool(field: Field, ms: number): number {
  const { cols, rows, heat, spare } = field;
  const lasting = Math.exp(-ms / LASTING);
  const draught = (DRAUGHT * ms) / 1000;
  const spread = Math.min(0.2, (SPREAD * ms * 60) / 1000);
  let hottest = 0;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const at = j * cols + i;
      const own = heat[at]!;
      const round =
        (i ? heat[at - 1]! : own) +
        (i < cols - 1 ? heat[at + 1]! : own) +
        (j ? heat[at - cols]! : own) +
        (j < rows - 1 ? heat[at + cols]! : own);
      const next = Math.max(0, (own + spread * (round - 4 * own)) * lasting - draught);
      spare[at] = next;
      if (next > hottest) hottest = next;
    }
  field.heat = spare;
  field.spare = heat;
  if (hottest >= COLD) return hottest;
  field.heat.fill(0);
  return 0;
}
