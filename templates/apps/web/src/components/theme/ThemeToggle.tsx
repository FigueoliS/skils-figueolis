"use client";

import { useEffect, useState } from "react";

type Choice = "system" | "light" | "dark";
const KEY = "{{SIGLA}}-theme";

const OPTIONS: Array<{ value: Choice; label: string; icon: JSX.Element }> = [
  {
    value: "system",
    label: "Automático (igual ao aparelho)",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <rect x="2.5" y="3.5" width="15" height="10" rx="1.8" />
        <path d="M7 17h6M10 13.5V17" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    value: "light",
    label: "Claro",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="10" cy="10" r="3.4" />
        <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    value: "dark",
    label: "Escuro",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M16.5 12.3A6.8 6.8 0 0 1 7.7 3.5a6.8 6.8 0 1 0 8.8 8.8Z" strokeLinejoin="round" />
      </svg>
    ),
  },
];

function apply(choice: Choice) {
  const root = document.documentElement;
  if (choice === "system") delete root.dataset.theme;
  else root.dataset.theme = choice;
}

/** Automático, claro ou escuro. Remembered in this browser only. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [choice, setChoice] = useState<Choice>("system");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved === "light" || saved === "dark") setChoice(saved);
    } catch {
      /* private window: stays automatic */
    }
  }, []);

  function pick(next: Choice) {
    setChoice(next);
    apply(next);
    try {
      if (next === "system") window.localStorage.removeItem(KEY);
      else window.localStorage.setItem(KEY, next);
    } catch {
      /* still applied for this visit */
    }
  }

  return (
    <div role="group" aria-label="Tema" className={`inline-flex shrink-0 items-center gap-0.5 rounded-full bg-sunken p-1 ring-1 ring-inset ring-line ${className}`}>
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          title={option.label}
          aria-label={option.label}
          aria-pressed={choice === option.value}
          onClick={() => pick(option.value)}
          className={`grid h-7 w-7 place-items-center rounded-full transition-colors [&>svg]:h-4 [&>svg]:w-4 ${
            choice === option.value ? "bg-surface text-ink-deep shadow-sm ring-1 ring-line" : "text-slate-500 hover:text-ink-deep"
          }`}
        >
          {option.icon}
        </button>
      ))}
    </div>
  );
}

/**
 * Runs before the page paints, so a saved choice never flashes the other
 * theme. Goes in <head> as an inline script.
 */
export const themeScript = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
