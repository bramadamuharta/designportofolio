/** The thin arrow on the universe's buttons: on, out to another site, or down. */
export function Arrow({ to = 'right' }: { to?: 'right' | 'out' | 'down' | 'left' }) {
  const turn = { right: 0, out: -45, down: 90, left: 180 }[to];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={18}
      height={18}
      className="space-arrow"
      data-to={to}
    >
      <path
        transform={`rotate(${turn} 12 12)`}
        d="M3 12h17M14 6l6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
