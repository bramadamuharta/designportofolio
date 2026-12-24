import { useReducedMotion } from 'motion/react';
import { usePlay } from '../play';
import { Stand } from '../Stand';
import { OptionsPhone } from './OptionsPhone';
import { matching, type Mode } from './reading';
import { Sentence, type Parts } from './Sentence';

type Way = {
  mode: Mode;
  name: string;
  text: string;
  /** What its phone shows, for screen readers. */
  label: string;
};

/**
 * The same contract in Basic and in Advanced, side by side at every width: each
 * piece of the sentence comes forward on both phones at once, so one can see
 * where it stands in either. Under reduced motion both stand still.
 */
export function TwoWays({
  label,
  sentence,
  ways,
}: {
  label: string;
  sentence: Parts;
  ways: readonly [Way, Way];
}) {
  return (
    <Stand label={label}>
      {(playing) => <Both playing={playing} sentence={sentence} ways={ways} />}
    </Stand>
  );
}

function Both({
  playing,
  sentence,
  ways,
}: {
  playing: boolean;
  sentence: Parts;
  ways: readonly [Way, Way];
}) {
  const reduced = useReducedMotion() ?? false;
  const {
    beat: { now },
  } = usePlay(matching, 'matches', playing, reduced);
  return (
    <div className="op-ways">
      <Sentence parts={sentence} now={now} />
      {ways.map(({ mode, name, text, label }) => (
        <div key={mode} className="op-way">
          <h3>{name}</h3>
          <p>{text}</p>
          <OptionsPhone screen={mode} now={now} label={label} />
        </div>
      ))}
    </div>
  );
}
