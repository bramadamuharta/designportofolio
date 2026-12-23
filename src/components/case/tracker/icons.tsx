import type { ReactNode } from 'react';

/** The app's small line icons, drawn on a 24-point square in the colour of the text round them. */
const line: Record<string, ReactNode> = {
  back: <path d="M20 12H4.5M11 5l-7 7 7 7" />,
  left: <path d="m14.5 5-7 7 7 7" />,
  right: <path d="m9.5 5 7 7-7 7" />,
  up: <path d="m5 15 7-6 7 6" />,
  close: <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />,
  check: <path d="m5 12.5 4.8 4.8L19.5 7" />,
  arrow: <path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" />,
  camera: (
    <>
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.7l1.6-2.5h6.4L16.8 7h2.7A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
      <circle cx="12" cy="12.8" r="3.4" />
    </>
  ),
  calendar: (
    <path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v12A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 5 5zM8 2.8V6.5M16 2.8V6.5M7.5 11h9M7.5 15h5" />
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <path d="M12 2v4.5M12 17.5V22M2 12h4.5M17.5 12H22" />
    </>
  ),
  shield: (
    <path d="M12 2.8 19.5 5.5v6c0 4.6-3 8-7.5 9.8-4.5-1.8-7.5-5.2-7.5-9.8v-6zM8.7 11.8l2.4 2.4 4.3-4.4" />
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.5v.2" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.3 9.5a2.7 2.7 0 1 1 3.9 2.4c-.9.5-1.2 1-1.2 1.9M12 16.8v.2" />
    </>
  ),
  cap: <path d="M2.5 9 12 4.5 21.5 9 12 13.5zM6 11v5c3.5 2.7 8.5 2.7 12 0v-5M21.5 9v6" />,
  building: (
    <path d="M4 20V6.5L12 4v16M12 8h8v12M3 20h18M7 9v.2M7 12.5v.2M7 16v.2M16 11.5v.2M16 15.5v.2" />
  ),
  tag: (
    <path d="M8.5 4.5h11a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-11a1.5 1.5 0 0 1-1.2-.6L3 12.6a1 1 0 0 1 0-1.2l4.3-6.3a1.5 1.5 0 0 1 1.2-.6zM11 15.5l5.5-7M11.7 9.2v.1M15.8 14.8v.1" />
  ),
  list: (
    <path d="M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 8h8M8 12h6M8 16h4" />
  ),
  person: (
    <path d="M12 3a4 4 0 0 1 4 4c0 2.3-1.7 5-4 5S8 9.3 8 7a4 4 0 0 1 4-4zM8.6 11.5C5.7 12.6 4 15 4 18.5V20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-3.5-1.7-5.9-4.6-7" />
  ),
  homeLine: (
    <path d="M2.5 9.5 12 2.5l9.5 7V20a1.5 1.5 0 0 1-1.5 1.5h-4.5V15a3.5 3.5 0 0 0-7 0v6.5H4A1.5 1.5 0 0 1 2.5 20z" />
  ),
  busLine: (
    <path d="M4.5 17.5H3a1 1 0 0 1-1-1V6h15.5A4.5 4.5 0 0 1 22 10.5v6a1 1 0 0 1-1 1h-1.5M8.5 17.5h7M2 12h20M9 6v6M15.5 6v6M8.5 17.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM19.5 17.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />
  ),
  peopleLine: (
    <path d="M7 6.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM1.5 19v-1c0-2.5 2-4 5.5-4 1 0 1.9.1 2.6.4M15 4.5a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4zM8 19.5c0-4 2.7-6 7-6s7 2 7 6z" />
  ),
  schoolLine: (
    <path d="M2.5 20.5V8L7 4l4.5 4v12.5zM11.5 10.5H21v10H2.5M7 8.5v.1M14.5 13.7v.1M18 13.7v.1M14.5 17v.1M18 17v.1" />
  ),
};
const solid: Record<string, ReactNode> = {
  bus: (
    <path d="M3 4.5h15A3.8 3.8 0 0 1 21.8 8.3v8.4a1 1 0 0 1-1 1h-.9a2.3 2.3 0 0 1-4.5 0H8.6a2.3 2.3 0 0 1-4.5 0H3a1 1 0 0 1-1-1v-11a1.2 1.2 0 0 1 1-1.2zm1 2.3v3.7h5.4l1.5-3.7zm8.6 0-1.5 3.7h.9l1.5-3.7zm2.5 0-1.5 3.7h6V8.3a1.5 1.5 0 0 0-1.5-1.5z" />
  ),
  home: (
    <path d="M10.8 2.4 2.5 8.9V20A1.5 1.5 0 0 0 4 21.5h5V15a3 3 0 0 1 6 0v6.5h5a1.5 1.5 0 0 0 1.5-1.5V8.9l-8.3-6.5a2 2 0 0 0-2.4 0z" />
  ),
  personFull: (
    <path d="M12 2.5a4.7 4.7 0 0 1 4.7 4.7c0 1.7-.7 3.3-1.8 4.4 3.5.9 5.6 3.6 5.6 7.4v1a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 20v-1c0-3.8 2.1-6.5 5.6-7.4a6.5 6.5 0 0 1-1.8-4.4A4.7 4.7 0 0 1 12 2.5z" />
  ),
  people: (
    <path d="M6.5 6a3.2 3.2 0 0 1 2.6 5 3.2 3.2 0 0 1-.4.5c-2 .9-3.2 2.9-3.4 5.5v1.5H2a1 1 0 0 1-1-1c0-3.2 1.3-5.2 3.6-6A3.2 3.2 0 0 1 6.5 6zm8.5-2.5a4 4 0 0 1 2.7 7c3 .9 4.8 3.3 4.8 6.7v1.3a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-1.3c0-3.4 1.8-5.8 4.8-6.7a4 4 0 0 1 2.7-7z" />
  ),
  school: (
    <path d="M2 6.5A1.5 1.5 0 0 1 3.5 5h3v15.5h-3A1.5 1.5 0 0 1 2 19zM8 3.5h12.5A1.5 1.5 0 0 1 22 5v14a1.5 1.5 0 0 1-1.5 1.5H8zM11 8v1.8h8V8zm0 4v1.8h8V12z" />
  ),
  calendarFull: (
    <path d="M7 1.5h2V4h6V1.5h2V4h1.5A2.5 2.5 0 0 1 21 6.5v12a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-12A2.5 2.5 0 0 1 5.5 4H7zM7.5 10v1.9h9V10zm0 4v1.9h4.7V14z" />
  ),
  pin: (
    <path d="M12 1.5c4.7 0 8 3.4 8 7.8 0 5.2-4.7 8-8 13.2-3.3-5.2-8-8-8-13.2 0-4.4 3.3-7.8 8-7.8zm0 4.3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" />
  ),
};
/** A step's own sign: filled while it happens, only an outline before and after. */
export const stepIcons = {
  bus: ['bus', 'busLine'],
  home: ['home', 'homeLine'],
  people: ['people', 'peopleLine'],
  person: ['personFull', 'person'],
  school: ['school', 'schoolLine'],
} as const;

export function Icon({
  name,
  size = 20,
  bold,
  weight = bold ? 2.6 : 1.9,
}: {
  name: string;
  size?: number;
  bold?: boolean;
  weight?: number;
}) {
  const drawn = line[name];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={drawn ? 'none' : 'currentColor'}
      fillRule="evenodd"
      stroke={drawn ? 'currentColor' : 'none'}
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {drawn ?? solid[name]}
    </svg>
  );
}
