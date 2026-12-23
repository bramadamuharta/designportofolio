/**
 * Which moment of the day the phone shows (Day.tsx): the one whose words stand
 * nearest the phone's own middle. `middles` are measured from the top of the
 * screen, in the order of the day.
 */
export function momentAt(middles: readonly number[], line: number) {
  let nearest = 0;
  middles.forEach((middle, i) => {
    if (Math.abs(middle - line) < Math.abs(middles[nearest]! - line)) nearest = i;
  });
  return nearest;
}
