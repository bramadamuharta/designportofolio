import type { ReactNode } from 'react';

/** The app's small line icons on a 24-point square, in the colour of the text round them. */
const line = {
  home: <path d="M4 10.2 12 3.5l8 6.7V20h-5v-5.5H9V20H4z" />,
  down: <path d="m6 9.5 6 6 6-6" />,
  up: <path d="m6 15 6-6 6 6" />,
  left: <path d="m14.5 6-6 6 6 6" />,
  flash: <path d="M13 3 6 13h5l-1 8 7-10h-5zM4 4l16 16" />,
  back: <path d="M20 12H4.5M11 5.5 4.5 12l6.5 6.5" />,
  search: <path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5 20.5 20.5" />,
  filter: <path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" />,
  enter: <path d="M10 3.5h10.5v17H10M3 12h11M10.5 8.5 14 12l-3.5 3.5M10 3.5V6M10 18v2.5" />,
  leave: <path d="M14 3.5H3.5v17H14M10 12h11M17.5 8.5 21 12l-3.5 3.5M14 3.5V6M14 18v2.5" />,
  eye: (
    <>
      <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.6" />
    </>
  ),
  more: <path d="M6 12v.1M12 12v.1M18 12v.1" strokeWidth="2.8" />,
  mobile: (
    <path d="M7.5 3h9a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2" />
  ),
  phone: (
    <path d="M7.5 3.5 10 8.5 8 10.5c1 2.4 2.9 4.3 5.5 5.5l2-2 5 2.5c.3 2.2-1.3 4-3.5 4C10 20.5 3.5 14 3.5 7c0-2.2 1.8-3.8 4-3.5z" />
  ),
  car: (
    <path d="M4.5 16.5H3V12l2.2-1 2.3-4h8l3 4 2.5 1v4.5h-1.5M9 16.5h6M6.7 14.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM17.3 14.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" />
  ),
  pin: (
    <>
      <path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="5.5" />
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    </>
  ),
  bin: <path d="M4 6.5h16M9 6.5V3.5h6v3M6 6.5l.7 14h10.6l.7-14M10 10.5v6.5M14 10.5v6.5" />,
  minus: <path d="M6 12h12" />,
  plus: <path d="M12 5.5v13M5.5 12h13" />,
  swap: <path d="M20 8H5M8.5 4.5 5 8l3.5 3.5M4 16h15M15.5 12.5 19 16l-3.5 3.5" />,
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.3 2.8 2.8L16 9.5" />
    </>
  ),
  screen: <path d="M3.5 5.5h17v13h-17zM9 11.5h6M12 9.5v4" />,
  share: (
    <path d="M17.5 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM6.5 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM17.5 15.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM8.7 10.8l6.6-3.6M8.7 13.2l6.6 3.6" />
  ),
  dots: <path d="M12 5.5v.1M12 12v.1M12 18.5v.1" strokeWidth="3" />,
  menu: <path d="M2.5 5h19M2.5 12h19M2.5 19h19" />,
  bell: (
    <path d="M12 4.5c3.5 0 5.5 2.5 5.5 6v4l2 3h-15l2-3v-4c0-3.5 2-6 5.5-6zM12 4.5V2.5M10 20.5h4" />
  ),
  plane: (
    <path d="M21 12c0-1-1-1.5-2-1.5h-4.5L10.5 4H8.5l2 6.5H6L4 8.5H2.5L4 12l-1.5 3.5H4L6 13.5h4.5l-2 6.5h2l4-6.5H19c1 0 2-.5 2-1.5z" />
  ),
  building: (
    <path
      d="M5 3.5h14v17h-4.5v-4h-5v4H5zM8.5 7.5v.1M12 7.5v.1M15.5 7.5v.1M8.5 11v.1M12 11v.1M15.5 11v.1"
      strokeWidth="1.9"
    />
  ),
  medal: (
    <path d="M12 11.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM9.5 12 6.5 3.5h4L12 8l1.5-4.5h4l-3 8.5" />
  ),
  history: <path d="M4 12a8 8 0 1 1 2.5 5.8M4 12l-2-2.5M4 12l2.5-2M12 7.5V12l3 2" />,
  paper: <path d="M5.5 3.5h8l5 5v12h-13zM13.5 3.5v5h5" />,
  note: <path d="M4.5 4.5h15v10l-5 5h-10zM14.5 19.5v-5h5M8 9h8M8 12.5h4" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5.2l3.5 2" />
    </>
  ),
  scan: <path d="M4 8.5V4h4.5M15.5 4H20v4.5M20 15.5V20h-4.5M8.5 20H4v-4.5M4 12h16" />,
  user: <path d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4.5 20.5c0-4 3-6 7.5-6s7.5 2 7.5 6z" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof line;

export function Icon({
  name,
  size = 20,
  thick = 1.6,
}: {
  name: IconName;
  size?: number;
  thick?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={thick}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {line[name]}
    </svg>
  );
}
