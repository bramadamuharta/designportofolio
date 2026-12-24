import { useReducedMotion } from 'motion/react';
import { usePlay } from '../play';
import { Stand } from '../Stand';
import { OptionsPhone } from './OptionsPhone';
import { order, readAt, scenes, type PieceName } from './reading';
import { Sentence, type Parts } from './Sentence';

type Words = { title: string; text: string };

/** The table as the visitor first meets it, and the sentence with nothing in it yet. */
export function Unread({
  sentence,
  unsaid,
  label,
}: {
  sentence: Parts;
  /** What a screen reader hears for a blank. */
  unsaid: string;
  label: string;
}) {
  return (
    <div className="op-read">
      <Sentence parts={sentence} read={[]} unsaid={unsaid} />
      <OptionsPhone screen="advanced" label={label} />
    </div>
  );
}

/**
 * The options table being read (Brama, 2026-12-24): one piece of the screen
 * after another comes forward and fills its blank in the sentence, until one
 * number has become the whole of it. It plays by itself while on screen; Pause
 * stops it. Screen readers get the five steps as a list, and under reduced
 * motion that list is what everyone sees, beside the table with all of it lit.
 */
export function ReadIt({
  label,
  sentence,
  steps,
  before,
  whole,
}: {
  label: string;
  sentence: Parts;
  steps: Record<PieceName, Words>;
  /** Beside the table before the first piece, and once all of them are in. */
  before: Words;
  whole: Words;
}) {
  const reduced = useReducedMotion() ?? false;
  const list = (
    <ol className={reduced ? 'op-steps' : 'sr-only'}>
      {order.map((piece) => (
        <li key={piece}>
          <strong>{steps[piece].title}</strong> <span>{steps[piece].text}</span>
        </li>
      ))}
    </ol>
  );
  if (reduced)
    return (
      <div className="op-read">
        <div>
          <Sentence parts={sentence} />
          {list}
        </div>
        <OptionsPhone screen="advanced" read={order} label={label} />
      </div>
    );
  return (
    <div className="op-playing">
      <div className="sr-only">
        <Sentence parts={sentence} />
      </div>
      {list}
      <Stand label={label}>
        {(playing) => (
          <Reading
            playing={playing}
            sentence={sentence}
            steps={steps}
            before={before}
            whole={whole}
          />
        )}
      </Stand>
    </div>
  );
}

function Reading({
  playing,
  sentence,
  steps,
  before,
  whole,
}: {
  playing: boolean;
  sentence: Parts;
  steps: Record<PieceName, Words>;
  before: Words;
  whole: Words;
}) {
  const { beat } = usePlay(scenes, 'reading', playing, false);
  const { now, read } = readAt(beat);
  const { title, text } = now ? steps[now] : read.length ? whole : before;
  return (
    <div className="op-read" aria-hidden="true">
      <div>
        <Sentence parts={sentence} read={read} now={now} />
        <div className="op-note">
          {/* A fresh one each time, so that it comes in. */}
          <div key={title}>
            <strong>{title}</strong>
            <span>{text}</span>
          </div>
        </div>
      </div>
      <OptionsPhone screen="advanced" now={now} read={read} />
    </div>
  );
}
