/** Marks every `[data-enter]` in `root` as it first comes into view; the page's own CSS moves it. */
export function watchEntrances(root: HTMLElement): () => void {
  const seen = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        // What was scrolled past in one jump is in as well.
        if (!isIntersecting && boundingClientRect.bottom > 0) continue;
        (target as HTMLElement).dataset.in = '';
        seen.unobserve(target);
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  root.querySelectorAll('[data-enter]').forEach((element) => seen.observe(element));
  return () => seen.disconnect();
}
