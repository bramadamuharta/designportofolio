import { Stand } from './Stand';
import { Tracker } from './tracker/Tracker';
import type { SceneName } from './tracker/scenes';

/** A moment of the School Bus Tracker, handed to a block from the .mdx file. */
export type PhoneScene = {
  scene: SceneName;
  /** What the phone shows, for screen readers. */
  label: string;
};

/** The School Bus Tracker on its phone. */
export function Phone({ scene, label }: PhoneScene) {
  return (
    <Stand label={label}>
      {(playing) => <Tracker scene={scene} label={label} playing={playing} />}
    </Stand>
  );
}
