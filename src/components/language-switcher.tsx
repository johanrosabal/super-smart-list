'use client';

import { useLanguage } from '@/contexts/language-context';
import { Button } from '@/components/ui/button';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div id="language-switcher" className="flex gap-2">
      <Button
        id="language-button-en"
        variant={language === 'en' ? 'secondary' : 'ghost'}
        size="sm"
        onClick={() => setLanguage('en')}
      >
        English
      </Button>
      <Button
        id="language-button-es"
        variant={language === 'es' ? 'secondary' : 'ghost'}
        size="sm"
        onClick={() => setLanguage('es')}
      >
        Español
      </Button>
    </div>
  );
}
