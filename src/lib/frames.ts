/** Resolves after the next two frames: the browser has laid out and painted
    what was just changed, so a flight can measure it or start from it. */
export const nextFrame = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );
