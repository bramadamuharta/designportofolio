import { drawnAt, type Stroke } from './drawing';
import { putAt } from './pencil';

/** Where the pencil lies when the lesson is over. */
const REST = { x: 640, y: 330 };
const OVER = { from: 456, to: 480 };

/** The sheet of the lesson: returns what draws it as it is at a given second. */
export function makeBoard(sheet: SVGSVGElement) {
  const part = (name: string) => sheet.querySelector<SVGElement>(`[data-part=${name}]`)!;
  const lines = new Map<Stroke, { line: SVGPathElement; length: number }[]>();
  sheet.querySelectorAll<SVGPathElement>('[data-stroke]').forEach((line) => {
    const name = line.dataset.stroke as Stroke;
    lines.set(name, [...(lines.get(name) ?? []), { line, length: line.getTotalLength() }]);
  });
  // The dashes are gone over along the outline.
  lines.set('dashes', lines.get('body')!);
  const [sketch, dashes, paper, yellow, pink, anchors] = [
    'sketch',
    'dashes',
    'paper',
    'yellow',
    'pink',
    'anchors',
  ].map(part) as [SVGElement, SVGElement, SVGElement, SVGElement, SVGElement, SVGElement];
  const pencil = sheet.querySelector<SVGGElement>('.clev-pencil')!;

  /** The point a stroke has got to; one of several lines takes them in turn. */
  const pointOn = (name: Stroke, done: number) => {
    const all = lines.get(name)!;
    const i = Math.min(all.length - 1, Math.floor(done * all.length));
    const { line, length } = all[i]!;
    return line.getPointAtLength((done * all.length - i) * length);
  };

  /** Draws the sheet, and returns where the pencil's point is. */
  return (second: number): { x: number; y: number } => {
    const drawn = drawnAt(second);
    for (const name of ['box', 'circle', 'body', 'saucer', 'steam', 'handle'] as const) {
      const all = lines.get(name)!;
      all.forEach(({ line }, i) => {
        const done = Math.min(1, Math.max(0, drawn[name] * all.length - i));
        line.style.strokeDashoffset = String(1 - done);
        line.style.visibility = done > 0 ? '' : 'hidden';
      });
    }
    sketch.style.opacity = String(drawn.sketch);
    dashes.style.opacity = String(drawn.dashes);
    paper.style.opacity = String(drawn.body);
    anchors.style.opacity = String(drawn.body < 1 || drawn.yellow > 0 ? 0 : 1);
    yellow.setAttribute('height', String(178 * drawn.yellow));
    pink.setAttribute('width', String(212.5 * drawn.pink));

    let { x, y } = pointOn(drawn.pen, drawn[drawn.pen]);
    const toward = (from: { x: number; y: number }, share: number) => {
      x = from.x + (x - from.x) * share;
      // A hop, not a slide.
      y = from.y + (y - from.y) * share - Math.sin(share * Math.PI) * 26;
    };
    if (drawn.last && drawn.air < 1) toward(pointOn(drawn.last, 1), drawn.air);
    if (second > OVER.from) {
      const from = { x, y };
      ({ x, y } = REST);
      toward(from, (second - OVER.from) / (OVER.to - OVER.from));
    }
    putAt(pencil, x, y);
    return { x, y };
  };
}
