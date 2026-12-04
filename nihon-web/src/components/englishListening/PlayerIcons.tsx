// The listening player's button icons, drawn in the text colour so they match the theme (the ⏮ ⏭ characters show
// as coloured emoji on Windows). Decorative: each button has its own label.

const ICON = "h-4 w-4 shrink-0";

export function PlayIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" className={ICON} fill="currentColor"><path d="M4 2.5v11l9-5.5z" /></svg>;
}

export function PauseIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" className={ICON} fill="currentColor"><path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" /></svg>;
}

export function BackLineIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" className={ICON} fill="currentColor"><path d="M2.5 2.5h2v11h-2zM13.5 2.5v11L5.5 8z" /></svg>;
}

export function ForwardLineIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" className={ICON} fill="currentColor"><path d="M11.5 2.5h2v11h-2zM2.5 2.5v11L10.5 8z" /></svg>;
}
