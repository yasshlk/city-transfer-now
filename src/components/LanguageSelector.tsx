import { Globe, DollarSign } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage, Language, Currency } from '@/contexts/LanguageContext';

const languages = [
  { code: 'en' as Language, name: 'English', flag: '🇬🇧' },
  { code: 'tr' as Language, name: 'Türkçe', flag: '🇹🇷' },
  { code: 'gr' as Language, name: 'Ελληνικά', flag: '🇬🇷' },
  { code: 'de' as Language, name: 'Deutsch', flag: '🇩🇪' },
  { code: 'ru' as Language, name: 'Русский', flag: '🇷🇺' },
  { code: 'ar' as Language, name: 'العربية', flag: '🇸🇦' }
];

const currencies = [
  { code: 'EUR' as Currency, name: 'Euro', symbol: '€' },
  { code: 'USD' as Currency, name: 'US Dollar', symbol: '$' },
  { code: 'GBP' as Currency, name: 'British Pound', symbol: '£' },
  { code: 'TRY' as Currency, name: 'Turkish Lira', symbol: '₺' },
  { code: 'SAR' as Currency, name: 'Saudi Riyal', symbol: 'ر.س' }
];

export default function LanguageSelector() {
  const { language, setLanguage, currency, setCurrency, t } = useLanguage();

  return (
    <div className="flex items-center gap-1 sm:gap-4">
      {/* Language Selector */}
      <div className="flex items-center gap-1 sm:gap-2">
        <Globe className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-[60px] sm:w-[140px] h-6 sm:h-9 bg-background border-input text-foreground text-xs sm:text-sm flex-shrink-0">
            <SelectValue className="flex items-center justify-center">
              <span className="hidden sm:inline">
                {languages.find(l => l.code === language)?.flag} {languages.find(l => l.code === language)?.name}
              </span>
              <span className="sm:hidden flex items-center justify-center">
                {languages.find(l => l.code === language)?.flag}
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {languages.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                <span className="hidden sm:inline">{lang.flag} {lang.name}</span>
                <span className="sm:hidden">{lang.flag}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Currency Selector */}
      <div className="flex items-center gap-1 sm:gap-2">
        <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
        <Select value={currency} onValueChange={setCurrency}>
          <SelectTrigger className="w-[50px] sm:w-[120px] h-6 sm:h-9 bg-background border-input text-foreground text-xs sm:text-sm flex-shrink-0">
            <SelectValue className="flex items-center justify-center">
              <span className="hidden sm:inline">
                {currencies.find(c => c.code === currency)?.symbol} {currency}
              </span>
              <span className="sm:hidden flex items-center justify-center">
                {currencies.find(c => c.code === currency)?.symbol}
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {currencies.map((curr) => (
              <SelectItem key={curr.code} value={curr.code}>
                <span className="hidden sm:inline">{curr.symbol} {curr.code}</span>
                <span className="sm:hidden">{curr.symbol}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}