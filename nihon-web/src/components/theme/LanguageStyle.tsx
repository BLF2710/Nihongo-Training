import { useEffect } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { ALL_LANGUAGE_STYLE_CLASSES, languageStyleClass } from "../../lib/languageStyle";
import "../../medieval.css";

// Puts the chosen language's look on <body>, so every page, dialog and menu takes it, and swaps it when the
// learner switches language.
export function LanguageStyle() {
  const { language } = useLanguage();
  useEffect(() => {
    const styleClass = languageStyleClass(language);
    document.body.classList.remove(...ALL_LANGUAGE_STYLE_CLASSES);
    if (styleClass) document.body.classList.add(styleClass);
  }, [language]);
  return null;
}
