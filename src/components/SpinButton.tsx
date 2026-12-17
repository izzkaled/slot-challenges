type SpinButtonProps = {
  disabled: boolean;
  busy?: boolean;
  onSpin: () => void;
};

export function SpinButton({ disabled, busy = false, onSpin }: SpinButtonProps) {
  return (
    <button
      type="button"
      onClick={onSpin}
      disabled={disabled}
      aria-busy={busy}
      aria-keyshortcuts="Space"
      className="touch-target min-h-12 min-w-[10rem] rounded-xl border-2 border-neon bg-neon/15 px-8 text-lg font-bold text-neon shadow-[0_0_20px_rgba(62,224,194,0.25)] transition enabled:hover:bg-neon/25 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:border-arcade-edge disabled:bg-transparent disabled:text-foreground/35 disabled:shadow-none"
    >
      {busy ? "جاري اللف…" : "لف"}
    </button>
  );
}
