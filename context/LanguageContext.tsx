import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, Language, TranslationKey } from '../locales/translations';
import { useCurrency } from './CurrencyContext';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children?: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('fr');
  const { setCurrency } = useCurrency();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (isInitialized) return;

    // 1. Détection de la Langue (Basée sur les préférences navigateur)
    const browserLang = navigator.language.toLowerCase();
    
    if (browserLang.startsWith('fr')) {
      setLanguage('fr');
    } else {
      setLanguage('en');
    }

    // 2. Détection de la Devise (Basée sur le Fuseau Horaire / Timezone)
    // C'est beaucoup plus fiable pour l'Afrique car 'fr-FR' est souvent la locale par défaut
    // même au Cameroun, mais le fuseau horaire est spécifique (ex: Africa/Douala).
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    console.log("Detected User Timezone:", timeZone);

    const xafZones = ['Africa/Douala', 'Africa/Libreville', 'Africa/Bangui', 'Africa/Ndjamena', 'Africa/Brazzaville', 'Africa/Kinshasa', 'Africa/Malabo'];
    const xofZones = ['Africa/Dakar', 'Africa/Abidjan', 'Africa/Bamako', 'Africa/Ouagadougou', 'Africa/Lome', 'Africa/Porto-Novo', 'Africa/Cotonou', 'Africa/Niamey', 'Africa/Bissau'];

    if (xafZones.includes(timeZone) || xafZones.some(z => timeZone.includes(z.split('/')[1]))) {
       // Zone CEMAC
       setCurrency('XAF');
    } else if (xofZones.includes(timeZone) || xofZones.some(z => timeZone.includes(z.split('/')[1]))) {
       // Zone UEMOA
       setCurrency('XOF');
    } else if (timeZone.startsWith('America/')) {
       // Zone Amérique
       setCurrency('USD');
    } else {
       // Europe et Reste du monde
       setCurrency('EUR');
    }

    setIsInitialized(true);
  }, [isInitialized, setCurrency]);

  const t = (key: TranslationKey): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
};