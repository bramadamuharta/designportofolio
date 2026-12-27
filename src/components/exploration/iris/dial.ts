/**
 * The ring of the lens: five stops of time, a turn of `STEP` degrees apart, and one mark they
 * come to. `pos` is where the ring stands, 0 at the first stop and 4 at the last.
 */
export const STEP = 54;
export const LAST = 4;

/** Where stop `i` stands from the mark, in degrees; the ring itself is turned by stop 0's. */
export const from = (i: number, pos: number) => (i - pos) * STEP;

/** Past either end the ring only gives a little. */
const GIVE = 0.3;
export function within(pos: number): number {
  if (pos < 0) return -GIVE * (1 - Math.exp(pos / GIVE));
  if (pos > LAST) return LAST + GIVE * (1 - Math.exp((LAST - pos) / GIVE));
  return pos;
}

/** The stop a ring let go of comes to: `speed` in stops a second. */
export function stopAt(pos: number, speed: number): number {
  return Math.min(LAST, Math.max(0, Math.round(pos + speed * 0.18)));
}

/** How far a hand has turned, in degrees, by the shorter way round. */
export function turned(before: number, now: number): number {
  return ((((now - before + 180) % 360) + 360) % 360) - 180;
}

/** How much of a picture is seen `away` stops from the mark: one is gone before the next is in. */
export function exposed(away: number): number {
  return Math.min(1, Math.max(0, 1.5 - 2 * Math.abs(away)));
}

/** The hour it ends if it is started now, written as in Jakarta: 23.20. */
export function lightsOut(now: Date, minutes: number): string {
  const end = new Date(now.getTime() + minutes * 60_000);
  const two = (value: number) => String(value).padStart(2, '0');
  return `${two(end.getHours())}.${two(end.getMinutes())}`;
}
