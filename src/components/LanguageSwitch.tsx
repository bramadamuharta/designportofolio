import { useId } from "react";
import { languageNames, ui, type Language } from "@/content/site";
import { useI18n } from "@/lib/i18n";

/** Round flags, drawn small: they only need to be recognised. */
function Flag({ language }: { language: Language }) {
  const clip = useId();
  if (language === "id") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="size-[18px] shrink-0"
      >
        <defs>
          <clipPath id={clip}>
            <circle cx="10" cy="10" r="10" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>
          <rect width="20" height="10" fill="#ce1126" />
          <rect y="10" width="20" height="10" fill="#ffffff" />
        </g>
      </svg>
    );
  }
  // United Kingdom, simplified for 18px.
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-[18px] shrink-0"
    >
      <defs>
        <clipPath id={clip}>
          <circle cx="10" cy="10" r="10" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="20" height="20" fill="#012169" />
        <path d="M0 0l20 20M20 0L0 20" stroke="#ffffff" strokeWidth="4" />
        <path d="M0 0l20 20M20 0L0 20" stroke="#c8102e" strokeWidth="1.5" />
        <path d="M10 0v20M0 10h20" stroke="#ffffff" strokeWidth="6" />
        <path d="M10 0v20M0 10h20" stroke="#c8102e" strokeWidth="3.5" />
      </g>
    </svg>
  );
}

const ORDER: Language[] = ["en", "id"];

/**
 * The language switch: a capsule holding both languages, each with its flag
 * and code, the current one filled. Both choices are always visible, so it
 * reads as a choice rather than a stray "ID" link.
 */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { t, language, setLanguage } = useI18n();
  return (
    <div
      role="group"
      aria-label={t(ui.languageLabel)}
      className={`inline-flex items-center gap-0.5 rounded-full bg-ground/70 p-1 ${className}`}
    >
      {ORDER.map((lang) => {
        const active = lang === language;
        return (
          <button
            key={lang}
            type="button"
            lang={lang}
            aria-pressed={active}
            aria-label={languageNames[lang]}
            onClick={() => setLanguage(lang)}
            className={`flex min-h-9 items-center gap-1.5 rounded-full px-2.5 text-[0.8125rem] font-bold transition-colors duration-200 ${
              active ? "bg-ink text-ground" : "text-ink/75 hover:text-ink"
            }`}
          >
            <Flag language={lang} />
            {lang.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
