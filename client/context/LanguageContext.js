"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { translations } from "@/utils/translations";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("uz");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("bunyera_lang");
      if (saved && translations[saved]) {
        setLangState(saved);
      }
    } catch {}
  }, []);

  const setLang = (code) => {
    if (!translations[code] || code === lang) return;
    setLangState(code);
    try {
      localStorage.setItem("bunyera_lang", code);
    } catch {}
  };

  const t = translations[lang] || translations.en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={lang}
          initial={{ opacity: 0.75, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0.75, y: -4 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="flex min-h-screen flex-col"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}