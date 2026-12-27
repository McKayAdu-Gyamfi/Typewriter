const base = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

const paths = {
  volume: (
    <>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </>
  ),
  volumeOff: (
    <>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="m16 9 5 6M21 9l-5 6" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </>
  ),
  pencil: (
    <>
      <path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="M14.5 6.5 17.5 9.5" />
    </>
  ),
  pages: (
    <>
      <path d="M4 5h7v14H4zM13 5h7v14h-7z" />
      <path d="M6 9h3M15 9h3M15 13h3" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  download: (
    <>
      <path d="M12 4v11" />
      <path d="m8 11 4 4 4-4" />
      <path d="M5 19h14" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  trash: (
    <>
      <path d="M4 7h16M10 7V5h4v2M6 7l1 13h10l1-13" />
    </>
  ),
  bell: (
    <>
      <path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6Z" />
      <path d="M10.5 19a2 2 0 0 0 3 0" />
    </>
  ),
  check: <path d="m5 12 5 5L19 7" />,
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
  flash: (
    <>
      <circle cx="12" cy="13" r="3.2" />
      <path d="M12 4.5v2M12 19.5v.5M5.5 13h-2M20.5 13h-2M7.4 8.4 6 7M16.6 8.4 18 7M7.4 17.6 6 19M16.6 17.6 18 19" />
    </>
  ),
  flashOff: (
    <>
      <circle cx="12" cy="13" r="3.2" />
      <path d="M5.5 13h-2M20.5 13h-2M4 4l16 16" />
    </>
  ),
  sheet: (
    <>
      <rect x="6" y="3.5" width="12" height="17" rx="1.2" />
      <path d="M9 9h6M9 12.5h6M9 16h3" />
    </>
  ),
};

export default function Icon({ name, size = 16, className = '', strokeWidth }) {
  const d = paths[name];
  if (!d) return null;
  return (
    <svg
      {...base}
      width={size}
      height={size}
      strokeWidth={strokeWidth ?? base.strokeWidth}
      className={className}
      aria-hidden="true"
    >
      {d}
    </svg>
  );
}
