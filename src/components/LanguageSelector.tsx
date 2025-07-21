import { Globe, DollarSign } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage, Language, Currency } from '@/contexts/LanguageContext';

const languages = [
  { code: 'en' as Language, name: 'English', flag: '🇬🇧' },
  { code: 'tr' as Language, name: 'Türkçe', flag: '🇹🇷' },
  { code: 'gr' as Language, name: 'Ελληνικά', flag: '🇬🇷' },
  { code: 'de' as Language, name: 'Deutsch', flag: '🇩🇪' },
  { code: 'ru' as Language, name: 'Русский', flag: '🇷🇺' }
];

const currencies = [
  { code: 'EUR' as Currency, name: 'Euro', symbol: '€' },
  { code: 'USD' as Currency, name: 'US Dollar', symbol: '$' },
  { code: 'GBP' as Currency, name: 'British Pound', symbol: '£' },
  { code: 'TRY' as Currency, name: 'Turkish Lira', symbol: '₺' }
];

export default function LanguageSelector() {
  const { language, setLanguage, currency, setCurrency, t } = useLanguage();

  return (
    <div className="flex items-center gap-4">
      {/* Language Selector */}
      <div className="flex items-center gap-2">
        <Globe className="h-4 w-4 text-muted-foreground" />
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-[140px] bg-background border-input text-foreground">
            <SelectValue>
              {languages.find(l => l.code === language)?.flag} {languages.find(l => l.code === language)?.name}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {languages.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                {lang.flag} {lang.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Currency Selector */}
      <div className="flex items-center gap-2">
        <DollarSign className="h-4 w-4 text-muted-foreground" />
        <Select value={currency} onValueChange={setCurrency}>
          <SelectTrigger className="w-[120px] bg-background border-input text-foreground">
            <SelectValue>
              {currencies.find(c => c.code === currency)?.symbol} {currency}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {currencies.map((curr) => (
              <SelectItem key={curr.code} value={curr.code}>
                {curr.symbol} {curr.code}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}