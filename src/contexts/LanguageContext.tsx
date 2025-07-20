import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'en' | 'tr' | 'gr' | 'de' | 'ru';
export type Currency = 'EUR' | 'USD' | 'GBP' | 'TRY';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (curr: Currency) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  en: {
    'book_transfer': 'Book Your Transfer',
    'professional_transfers': 'Professional airport and city transfers',
    'select_transfer_type': 'Select Transfer Type',
    'airport_pickup': 'Airport Pickup',
    'airport_dropoff': 'Airport Drop-off',
    'city_to_city': 'City to City',
    'pickup_location': 'Pickup Location',
    'dropoff_location': 'Drop-off Location',
    'select_pickup': 'Select pickup location',
    'select_dropoff': 'Select drop-off location',
    'estimated_price': 'Estimated Price',
    'price_per_car': 'Price shown is per car (2 cars required)',
    'travel_date': 'Travel Date',
    'pick_date': 'Pick a date',
    'time': 'Time',
    'flight_number': 'Flight Number',
    'passengers': 'Number of Passengers',
    'passenger': 'passenger',
    'passengers_plural': 'passengers',
    'regulation_alert': 'Due to regulation, 2 cars are required for more than 4 passengers.',
    'payment_method': 'Payment Method',
    'cash': 'Cash',
    'bank_transfer': 'Bank Transfer',
    'full_name': 'Full Name',
    'whatsapp_number': 'WhatsApp Number',
    'book_via_whatsapp': 'Book Transfer via WhatsApp',
    'submitting': 'Submitting...',
    'booking_success': 'Booking Submitted Successfully! 🚖',
    'booking_success_desc': "Your booking details have been sent via WhatsApp. We'll contact you shortly to confirm.",
    'error': 'Error',
    'error_desc': 'Failed to submit booking. Please try again.',
    'currency': 'Currency'
  },
  tr: {
    'book_transfer': 'Transfer Rezervasyonu',
    'professional_transfers': 'Profesyonel havalimanı ve şehir transferleri',
    'select_transfer_type': 'Transfer Türünü Seçin',
    'airport_pickup': 'Havalimanı Karşılama',
    'airport_dropoff': 'Havalimanı Bırakma',
    'city_to_city': 'Şehir Arası',
    'pickup_location': 'Alış Yeri',
    'dropoff_location': 'Bırakış Yeri',
    'select_pickup': 'Alış yerini seçin',
    'select_dropoff': 'Bırakış yerini seçin',
    'estimated_price': 'Tahmini Fiyat',
    'price_per_car': 'Gösterilen fiyat araç başına (2 araç gerekli)',
    'travel_date': 'Seyahat Tarihi',
    'pick_date': 'Tarih seçin',
    'time': 'Saat',
    'flight_number': 'Uçuş Numarası',
    'passengers': 'Yolcu Sayısı',
    'passenger': 'yolcu',
    'passengers_plural': 'yolcu',
    'regulation_alert': 'Yönetmelik gereği 4\'ten fazla yolcu için 2 araç gereklidir.',
    'payment_method': 'Ödeme Yöntemi',
    'cash': 'Nakit',
    'bank_transfer': 'Banka Havalesi',
    'full_name': 'Ad Soyad',
    'whatsapp_number': 'WhatsApp Numarası',
    'book_via_whatsapp': 'WhatsApp ile Rezervasyon Yap',
    'submitting': 'Gönderiliyor...',
    'booking_success': 'Rezervasyon Başarıyla Gönderildi! 🚖',
    'booking_success_desc': 'Rezervasyon bilgileriniz WhatsApp ile gönderildi. Kısa sürede onaylamak için sizinle iletişime geçeceğiz.',
    'error': 'Hata',
    'error_desc': 'Rezervasyon gönderilemedi. Lütfen tekrar deneyin.',
    'currency': 'Para Birimi'
  },
  gr: {
    'book_transfer': 'Κράτηση Μεταφοράς',
    'professional_transfers': 'Επαγγελματικές μεταφορές αεροδρομίου και πόλης',
    'select_transfer_type': 'Επιλέξτε Τύπο Μεταφοράς',
    'airport_pickup': 'Παραλαβή Αεροδρομίου',
    'airport_dropoff': 'Παράδοση Αεροδρομίου',
    'city_to_city': 'Πόλη προς Πόλη',
    'pickup_location': 'Τοποθεσία Παραλαβής',
    'dropoff_location': 'Τοποθεσία Παράδοσης',
    'select_pickup': 'Επιλέξτε τοποθεσία παραλαβής',
    'select_dropoff': 'Επιλέξτε τοποθεσία παράδοσης',
    'estimated_price': 'Εκτιμώμενη Τιμή',
    'price_per_car': 'Η τιμή που εμφανίζεται είναι ανά αυτοκίνητο (απαιτούνται 2 αυτοκίνητα)',
    'travel_date': 'Ημερομηνία Ταξιδιού',
    'pick_date': 'Επιλέξτε ημερομηνία',
    'time': 'Ώρα',
    'flight_number': 'Αριθμός Πτήσης',
    'passengers': 'Αριθμός Επιβατών',
    'passenger': 'επιβάτης',
    'passengers_plural': 'επιβάτες',
    'regulation_alert': 'Σύμφωνα με τον κανονισμό, απαιτούνται 2 αυτοκίνητα για περισσότερους από 4 επιβάτες.',
    'payment_method': 'Μέθοδος Πληρωμής',
    'cash': 'Μετρητά',
    'bank_transfer': 'Τραπεζική Μεταφορά',
    'full_name': 'Πλήρες Όνομα',
    'whatsapp_number': 'Αριθμός WhatsApp',
    'book_via_whatsapp': 'Κράτηση μέσω WhatsApp',
    'submitting': 'Αποστολή...',
    'booking_success': 'Η Κράτηση Υποβλήθηκε Επιτυχώς! 🚖',
    'booking_success_desc': 'Τα στοιχεία της κράτησής σας έχουν σταλεί μέσω WhatsApp. Θα επικοινωνήσουμε μαζί σας σύντομα για επιβεβαίωση.',
    'error': 'Σφάλμα',
    'error_desc': 'Αποτυχία υποβολής κράτησης. Παρακαλώ δοκιμάστε ξανά.',
    'currency': 'Νόμισμα'
  },
  de: {
    'book_transfer': 'Transfer Buchen',
    'professional_transfers': 'Professionelle Flughafen- und Stadttransfers',
    'select_transfer_type': 'Transfer-Typ Auswählen',
    'airport_pickup': 'Flughafen Abholung',
    'airport_dropoff': 'Flughafen Bringservice',
    'city_to_city': 'Stadt zu Stadt',
    'pickup_location': 'Abholort',
    'dropoff_location': 'Zielort',
    'select_pickup': 'Abholort auswählen',
    'select_dropoff': 'Zielort auswählen',
    'estimated_price': 'Geschätzter Preis',
    'price_per_car': 'Preis pro Auto (2 Autos erforderlich)',
    'travel_date': 'Reisedatum',
    'pick_date': 'Datum auswählen',
    'time': 'Zeit',
    'flight_number': 'Flugnummer',
    'passengers': 'Anzahl Passagiere',
    'passenger': 'Passagier',
    'passengers_plural': 'Passagiere',
    'regulation_alert': 'Aufgrund der Vorschriften sind 2 Autos für mehr als 4 Passagiere erforderlich.',
    'payment_method': 'Zahlungsmethode',
    'cash': 'Bar',
    'bank_transfer': 'Banküberweisung',
    'full_name': 'Vollständiger Name',
    'whatsapp_number': 'WhatsApp Nummer',
    'book_via_whatsapp': 'Transfer via WhatsApp Buchen',
    'submitting': 'Wird Gesendet...',
    'booking_success': 'Buchung Erfolgreich Übermittelt! 🚖',
    'booking_success_desc': 'Ihre Buchungsdetails wurden via WhatsApp gesendet. Wir werden uns in Kürze zur Bestätigung bei Ihnen melden.',
    'error': 'Fehler',
    'error_desc': 'Buchung konnte nicht übermittelt werden. Bitte versuchen Sie es erneut.',
    'currency': 'Währung'
  },
  ru: {
    'book_transfer': 'Забронировать Трансфер',
    'professional_transfers': 'Профессиональные трансферы из аэропорта и по городу',
    'select_transfer_type': 'Выберите Тип Трансфера',
    'airport_pickup': 'Встреча в Аэропорту',
    'airport_dropoff': 'Доставка в Аэропорт',
    'city_to_city': 'Между Городами',
    'pickup_location': 'Место Подачи',
    'dropoff_location': 'Место Назначения',
    'select_pickup': 'Выберите место подачи',
    'select_dropoff': 'Выберите место назначения',
    'estimated_price': 'Ориентировочная Цена',
    'price_per_car': 'Цена указана за машину (требуется 2 машины)',
    'travel_date': 'Дата Поездки',
    'pick_date': 'Выберите дату',
    'time': 'Время',
    'flight_number': 'Номер Рейса',
    'passengers': 'Количество Пассажиров',
    'passenger': 'пассажир',
    'passengers_plural': 'пассажиров',
    'regulation_alert': 'Согласно правилам, для более чем 4 пассажиров требуется 2 машины.',
    'payment_method': 'Способ Оплаты',
    'cash': 'Наличные',
    'bank_transfer': 'Банковский Перевод',
    'full_name': 'Полное Имя',
    'whatsapp_number': 'Номер WhatsApp',
    'book_via_whatsapp': 'Забронировать через WhatsApp',
    'submitting': 'Отправка...',
    'booking_success': 'Бронирование Успешно Отправлено! 🚖',
    'booking_success_desc': 'Детали вашего бронирования отправлены через WhatsApp. Мы свяжемся с вами в ближайшее время для подтверждения.',
    'error': 'Ошибка',
    'error_desc': 'Не удалось отправить бронирование. Пожалуйста, попробуйте снова.',
    'currency': 'Валюта'
  }
};

// Language detection based on browser/phone language
const detectLanguage = (): Language => {
  const browserLang = navigator.language.toLowerCase();
  
  if (browserLang.startsWith('tr')) return 'tr';
  if (browserLang.startsWith('el') || browserLang.startsWith('gr')) return 'gr';
  if (browserLang.startsWith('de')) return 'de';
  if (browserLang.startsWith('ru')) return 'ru';
  
  return 'en'; // Default fallback
};

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language>(detectLanguage());
  const [currency, setCurrency] = useState<Currency>('EUR');

  useEffect(() => {
    // Set default currency based on detected language
    const detectedLang = detectLanguage();
    setLanguage(detectedLang);
    
    if (detectedLang === 'tr') setCurrency('TRY');
    else if (detectedLang === 'en') setCurrency('GBP');
    else setCurrency('EUR');
  }, []);

  const t = (key: string): string => {
    return translations[language]?.[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, currency, setCurrency, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};