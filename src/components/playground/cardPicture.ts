/**
 * Paints a globe tile once, so that hundreds of them cost nothing to turn: only
 * the shot itself, filling a 3:2 tile with slightly rounded corners (Brama,
 * 2026-12-18: the picture alone, no glass, no name; the name is in the viewer).
 */
import { CELL } from './sphere';

/** The corners of a tile, as a share of its width. */
export const CORNER = 0.03;

export async function paintCard(source: string, width: number): Promise<HTMLCanvasElement> {
  const picture = new Image();
  picture.src = source;
  await picture.decode();

  const height = Math.round((width * CELL.height) / CELL.width);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext('2d')!;
  pen.imageSmoothingQuality = 'high';

  // A hair inside the edge, so that the edge stays smooth when small.
  const hair = width * 0.004;
  const tile = new Path2D();
  tile.roundRect(hair, hair, width - 2 * hair, height - 2 * hair, width * CORNER);
  pen.clip(tile);
  // Cropped to fill the tile, from the middle.
  const scale = Math.max(width / picture.naturalWidth, height / picture.naturalHeight);
  const [pw, ph] = [picture.naturalWidth * scale, picture.naturalHeight * scale];
  pen.drawImage(picture, (width - pw) / 2, (height - ph) / 2, pw, ph);
  return canvas;
}
