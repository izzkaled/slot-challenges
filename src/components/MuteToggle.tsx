type MuteToggleProps = {
  muted: boolean;
  onToggle: () => void;
};

export function MuteToggle({ muted, onToggle }: MuteToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={muted}
      aria-keyshortcuts="KeyM"
      aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
      className="ui-btn ui-btn-ghost touch-target gap-2 px-3"
    >
      <span aria-hidden className="inline-flex text-foreground">
        {muted ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M11 5 6 9H3v6h3l5 4V5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="m16 9 6 6M22 9l-6 6"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M11 5 6 9H3v6h3l5 4V5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a9 9 0 0 1 0 12"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        )}
      </span>
      <span className="hidden sm:inline">{muted ? "صامت" : "صوت"}</span>
    </button>
  );
}
