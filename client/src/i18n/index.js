import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import ta from "./locales/ta.json";

const KEY = "pawcareLang";
const SUPPORTED = ["en", "ta"];

// 1. a saved choice, 2. the browser's language, 3. English
const startLanguage = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (SUPPORTED.includes(saved)) return saved;
  } catch {
    // storage can be blocked, so we fall through
  }
  return navigator.language?.toLowerCase().startsWith("ta") ? "ta" : "en";
};

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ta: { translation: ta } },
  lng: startLanguage(),
  fallbackLng: "en", // a missing Tamil word shows the English one
  interpolation: { escapeValue: false }, // React already protects against injection
});

i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  try {
    localStorage.setItem(KEY, lng);
  } catch {
    // ignore
  }
});
document.documentElement.lang = i18n.language;

export default i18n;