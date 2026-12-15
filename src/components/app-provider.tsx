import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import type { Language } from "@/lib/content";

type Theme = "light" | "dark";

const copy = {
  en: {
    home: "Home",
    menu: "Menu",
    story: "Our story",
    gallery: "Gallery",
    admin: "Admin",
    language: "አማርኛ",
    explore: "Explore our menu",
    viewAll: "View full menu",
    featured: "House favourites",
    featuredIntro: "A few reasons to stay a little longer.",
    search: "Search the menu…",
    all: "All",
    details: "View details",
    unavailable: "Currently unavailable",
    noResults: "Nothing matched your search.",
    noResultsHint: "Try another name or browse a different category.",
    clear: "Clear search",
    category: "Category",
    priceNote: "Sample menu and prices for review — please confirm with our team.",
    visit: "Come for the coffee. Stay for the feeling.",
    visitText: "Find your corner, settle in and let us make your next cup.",
    call: "Call us",
    hours: "Opening hours",
    location: "Find us",
    contact: "Contact",
    rights: "All rights reserved.",
    light: "Switch to light theme",
    dark: "Switch to dark theme",
    close: "Close",
    galleryTitle: "Moments from Harena Coffee",
    galleryIntro: "Warm wood, living green and the little details that make our space yours.",
    storyTitle: "More than a coffee house",
    storyIntro: "An Ethiopian coffee ritual, reimagined for everyday connection.",
    backHome: "Back to home",
  },
  am: {
    home: "መነሻ",
    menu: "ምናሌ",
    story: "ስለ እኛ",
    gallery: "ጋለሪ",
    admin: "አስተዳዳሪ",
    language: "English",
    explore: "ምናሌያችንን ይመልከቱ",
    viewAll: "ሙሉ ምናሌ ይመልከቱ",
    featured: "የቤታችን ተወዳጆች",
    featuredIntro: "ትንሽ ተስተካክሉ እንዲቆዩ የሚያደርጉ ምርጫዎች።",
    search: "ምናሌውን ይፈልጉ…",
    all: "ሁሉም",
    details: "ዝርዝር ይመልከቱ",
    unavailable: "በአሁኑ ጊዜ የለም",
    noResults: "ከፍለግዎ ጋር የሚዛመድ ነገር አልተገኘም።",
    noResultsHint: "ሌላ ስም ይሞክሩ ወይም ሌላ ምድብ ይመልከቱ።",
    clear: "ፍለጋን አጽዳ",
    category: "ምድብ",
    priceNote: "ዓይነተ ምናሌ እና ዋጋዎች ለግምገማ — እባክዎ ከቡድናችን ጋር ያረጋግጡ።",
    visit: "ለቡና ይምጡ። ለስሜቱ ይቆዩ።",
    visitText: "ስፍራዎን ይምረጡ፣ ይመቸቱ እና ቀጣዩን ቡናዎን እኛ እናዘጋጅ።",
    call: "ይደውሉልን",
    hours: "የስራ ሰዓቶች",
    location: "አድራሻ",
    contact: "እውቂያ",
    rights: "መብቱ በሕግ የተጠበቀ ነው።",
    light: "ወደ ብሩህ ገጽታ ቀይር",
    dark: "ወደ ጨለማ ገጽታ ቀይር",
    close: "ዝጋ",
    galleryTitle: "የHarena Coffee ትዕይንቶች",
    galleryIntro: "ሞቅ ያለ እንጨት፣ አረንጓዴ ተክሎች እና ስፍራችንን የእርስዎ የሚያደርጉ ዝርዝሮች።",
    storyTitle: "ከቡና ቤት በላይ",
    storyIntro: "የኢትዮጵያ የቡና ልምድ ለዕለት ተእለት ግንኙነት።",
    backHome: "ወደ መነሻ ተመለስ",
  },
} as const;

export type AppCopy = (typeof copy)["en"] | (typeof copy)["am"];

type AppContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  theme: Theme;
  toggleTheme: () => void;
  t: AppCopy;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const savedLanguage = localStorage.getItem("coffee-bet-language");
    const savedTheme = localStorage.getItem("coffee-bet-theme");
    if (savedLanguage === "am" || savedLanguage === "en") setLanguageState(savedLanguage);
    if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (next: Language) => {
    setLanguageState(next);
    localStorage.setItem("coffee-bet-language", next);
  };

  const toggleTheme = () => {
    setTheme((current) => {
      const next = current === "light" ? "dark" : "light";
      localStorage.setItem("coffee-bet-theme", next);
      return next;
    });
  };

  const value = useMemo(
    () => ({ language, setLanguage, theme, toggleTheme, t: copy[language] }),
    [language, theme],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used within AppProvider");
  return value;
}
