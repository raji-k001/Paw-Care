import { useTranslation } from "react-i18next";

const LANGS = [["en", "EN"], ["ta", "தமிழ்"]];

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current = i18n.resolvedLanguage;

  return (
    <div className="flex overflow-hidden rounded border text-xs" role="group" aria-label="Language">
      {LANGS.map(([code, label]) => (
        <button key={code} onClick={() => i18n.changeLanguage(code)} aria-pressed={current === code}
          className={`px-2 py-1 ${current === code ? "bg-orange-600 text-white" : "hover:bg-orange-50"}`}>
          {label}
        </button>
      ))}
    </div>
  );
}