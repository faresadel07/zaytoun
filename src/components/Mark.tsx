/** The Zaytoun olive. Its colours follow the bar behind it, see `.mark` in index.css. */
export default function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="15 2 80 96" aria-hidden className={`mark ${className ?? ''}`}>
      <path className="mark-leaf" d="M54 34C55 16 68 5 92 4C92 20 78 33 54 34ZM52 34C38 32 24 24 18 9C35 7 49 15 52 34Z" />
      <ellipse className="mark-olive" cx="50" cy="66" rx="22.5" ry="30" transform="rotate(24 50 66)" />
      <ellipse className="mark-pimento" cx="41.5" cy="84" rx="8" ry="5.4" transform="rotate(24 41.5 84)" />
    </svg>
  );
}
