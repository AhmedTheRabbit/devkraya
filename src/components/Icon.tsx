type IconName = "anchor" | "leaf" | "sun" | "users" | "calendar" | "moon" | "wave";

const paths: Record<IconName, string> = {
  anchor:
    "M12 3a2 2 0 0 0-2 2c0 .9.6 1.7 1.4 1.9V9H8.5A1.5 1.5 0 0 0 7 10.5v1A1.5 1.5 0 0 0 8.5 13H11v6.6A8 8 0 0 1 4.3 12H3a9 9 0 0 0 18 0h-1.3A8 8 0 0 1 13 19.6V13h2.5A1.5 1.5 0 0 0 17 11.5v-1A1.5 1.5 0 0 0 15.5 9H13V6.9c.8-.2 1.4-1 1.4-1.9a2 2 0 0 0-2.4-2z",
  leaf:
    "M4 20c0-8 6-14 16-15 .5 0 1 .4 1 1-1 10-7 16-15 16H4v-2zm3.6-.4c4.4-1.3 7.6-4.5 9.9-9.9-5.4 2.3-8.6 5.5-9.9 9.9z",
  sun:
    "M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 3.2a3.8 3.8 0 1 1 0 7.6 3.8 3.8 0 0 1 0-7.6zM11 1h2v3h-2V1zm0 19h2v3h-2v-3zM1 11h3v2H1v-2zm19 0h3v2h-3v-2zM4 5.6 6.1 3.7 7.5 5.1 5.4 7 4 5.6zm12.5-1.9L18.6 4.9 17 6.5 14.9 4.7l1.6-1zm1.1 13.8-2.1 1.9-1.4-1.4 2.1-1.9 1.4 1.4zM4.4 18.4l1.4-1.4 2.1 1.9-1.4 1.4-2.1-1.9z",
  users:
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm7 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 13c-4 0-7 2-7 4.5V20h14v-2.5C16 15 13 13 9 13zm7 .5c-.6 0-1.2 0-1.8.2 1.7 1 2.8 2.4 2.8 4.3V20h5v-2c0-2.5-2.7-4.5-6-4.5z",
  calendar:
    "M7 2h2v2h6V2h2v2h3v18H4V4h3V2zm0 6v2h2V8H7zm4 0v2h2V8h-2zm4 0v2h2V8h-2zM7 12v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2zM7 16v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2z",
  moon: "M13 3a9 9 0 1 0 8 12.5A8 8 0 0 1 13 3z",
  wave: "M2 8c2.5-2 5-2 7.5 0s5 2 7.5 0 5-2 7 0M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 5-2 7 0",
};

export default function Icon({
  name,
  size = 22,
  className = "",
}: {
  name: IconName | string;
  size?: number;
  className?: string;
}) {
  const d = paths[name as IconName] ?? paths.wave;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}
