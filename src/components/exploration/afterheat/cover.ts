export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Where a picture of `ratio` (width by height) lies to fill `box`: CSS's object-fit cover. */
export function cover(
  box: Box,
  ratio: number,
  focus: readonly [x: number, y: number] = [50, 50],
): Box {
  const w = Math.max(box.w, box.h * ratio);
  const h = w / ratio;
  return {
    x: box.x + ((box.w - w) * focus[0]) / 100,
    y: box.y + ((box.h - h) * focus[1]) / 100,
    w,
    h,
  };
}
