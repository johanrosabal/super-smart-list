'use client';

import { useLanguage } from '@/contexts/language-context';
import { Button } from '@/components/ui/button';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex gap-2">
      <Button
        variant={language === 'en' ? 'secondary' : 'ghost'}
        size="sm"
        onClick={() => setLanguage('en')}
      >
        English
      </Button>
      <Button
        variant={language === 'es' ? 'secondary' : 'ghost'}
        size="sm"
        onClick={() => setLanguage('es')}
      >
        Español
      </Button>
    </div>
  );
}
