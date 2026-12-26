// The site's own mark: a steel coil seen from the end, crossing a border. The part past the border turns to the carbon-cost colour.
export function Mark({ size = 28, line = "currentColor", hot = "#f0743a" }: { size?: number; line?: string; hot?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M18 5.2A11 11 0 1 0 18 26.8M18 11.4A5 5 0 1 0 18 20.6" stroke={line} strokeWidth="3.4" />
      <path d="M23.4 7.9a11 11 0 0 1 0 16.2" stroke={hot} strokeWidth="3.4" />
      <path d="M20.7 1.5v29" stroke={line} strokeWidth="1.8" />
    </svg>
  );
}
