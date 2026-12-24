import { describe, expect, it } from 'vitest';
import { fillOf, films, origins, sparks, type Film, type Frame, type Track } from './films';
import layers from './layers.json';

const all = Object.entries(films) as [string, Film][];
const of = (film: Film, part: string) => film.tracks.filter((track) => track.part === part);
const endOf = (track: Track) => track.at + track.for;

describe('the three films of the referral', () => {
  it.each(all)('%s ends well before it starts again, so its last frame can be read', (_, film) => {
    const last = Math.max(...film.tracks.map(endOf));
    expect(film.length - last).toBeGreaterThanOrEqual(2000);
  });

  it.each(all)('%s leaves every part standing where it belongs, or gone', (_, film) => {
    for (const part of new Set(film.tracks.map((track) => track.part))) {
      const passing = /^(glint\d|tap|glow|count|veil|new\d|card|turn)$/.test(part);
      if (passing) continue;
      // A part may move and fade on tracks of their own: the last of each is what is left.
      const ends = of(film, part).map((track) => track.frames.at(-1)!);
      const last = Object.assign({ transform: 'none', opacity: 1 }, ...ends) as Frame;
      expect([part, last.opacity]).toEqual([part, 1]);
      expect(['none', 'scale(1)', 'rotateY(720deg)']).toContain(last.transform);
    }
  });

  it('brings the question first, then the other four out from behind it', () => {
    const first = of(films.arrival, 'question')[0]!;
    expect(first.at).toBe(250);
    for (const other of ['google', 'amazon', 'netflix', 'apple'])
      expect(of(films.arrival, other)[0]!.at).toBeGreaterThan(first.at + 500);
  });

  it('opens the card only once it is pressed, with its other face to the front', () => {
    const tap = of(films.rewards, 'tap').at(-1)!;
    const turn = of(films.rewards, 'turn')[0]!;
    expect(turn.at).toBeGreaterThan(tap.at);
    expect(turn.frames.at(-1)!.transform).toBe('rotateY(1260deg)'); // three and a half turns
    // What is in it is told only once it has stopped.
    expect(of(films.rewards, 'words')[0]!.at).toBeGreaterThanOrEqual(endOf(turn));
  });

  it('says how many are new before the list is there, and not on top of it', () => {
    const [comes, goes] = of(films.rewards, 'count');
    const veil = of(films.rewards, 'veil')[0]!;
    expect(goes!.at - endOf(comes!)).toBeGreaterThanOrEqual(900); // time to read it
    expect(endOf(goes!)).toBeLessThan(endOf(veil));
  });

  it('puts the money in after the wallet, and the coins after the money', () => {
    const at = (part: string) => of(films.wallet, part)[0]!.at;
    expect([at('front'), at('note2'), at('coin1')]).toEqual([200, 860, 1250]);
    expect(at('front')).toBe(at('back'));
  });

  it('turns each layer round a point on itself', () => {
    for (const [name, [x, y]] of Object.entries(origins)) {
      const [left, top, width, height] = layers[name as keyof typeof layers] as number[];
      expect(x).toBeGreaterThan(left! - 30);
      expect(x).toBeLessThan(left! + width! + 30);
      expect(y).toBeGreaterThan(top!);
      expect(y).toBeLessThan(top! + height! + 40);
    }
  });

  it('has a spark for every one that twinkles', () => {
    expect(of(films.arrival, `spark${sparks.arrival.length - 1}`)).toHaveLength(1);
    expect(of(films.arrival, `spark${sparks.arrival.length}`)).toHaveLength(0);
    expect(of(films.wallet, `spark${sparks.wallet.length - 1}`)).toHaveLength(1);
  });

  it('holds a part before its first move only, or a later one would undo it', () => {
    const move = (part: string, frames: Track['frames']): Track => ({
      ...{ part, frames, at: 0, for: 1, ease: 'linear' },
    });
    const tracks = [
      move('a', [{ opacity: 0 }, { opacity: 1 }]),
      move('a', [{ transform: 'none' }]),
      move('a', [{ opacity: 1 }, { opacity: 0 }]),
      move('b', [{ opacity: 1 }]),
    ];
    expect(tracks.map((_, i) => fillOf(tracks, i))).toEqual(['both', 'both', 'forwards', 'both']);
  });
});
