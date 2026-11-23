import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Locale = "en" | "ar";
type LocaleContextValue = { locale: Locale; isArabic: boolean; toggleLocale: () => void };
const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = localStorage.getItem("colorcraft-locale");
    return saved === "ar" ? "ar" : "en";
  });
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    localStorage.setItem("colorcraft-locale", locale);
  }, [locale]);
  const value = useMemo(() => ({ locale, isArabic: locale === "ar", toggleLocale: () => setLocale(current => current === "en" ? "ar" : "en") }), [locale]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useLocale must be used within LocaleProvider");
  return value;
}
