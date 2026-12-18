// Pause / play button for content that moves by itself (WCAG 2.2.2 "Pause, Stop, Hide").
// A toggle button with a fixed name: screen readers announce "pressed" when the motion is paused.
export function MotionToggle({
  paused,
  onToggle,
  label,
  className,
}: {
  paused: boolean;
  onToggle: () => void;
  label: string;
  className: string;
}) {
  return (
    <button type="button" className={className} aria-pressed={paused} aria-label={label} onClick={onToggle}>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        {paused ? <path d="M3 1.5v11l9.5-5.5z" fill="currentColor" /> : <path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor" />}
      </svg>
    </button>
  );
}
