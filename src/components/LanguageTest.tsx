import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function LanguageTest() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="p-4 bg-blue-100 rounded-lg m-4">
      <h3 className="text-lg font-bold mb-2">Language Test</h3>
      <p>Current Language: {language}</p>
      <p>Translation Test: {t('book_transfer')}</p>
      <div className="flex gap-2 mt-2">
        <button 
          onClick={() => setLanguage('en')}
          className="px-3 py-1 bg-blue-500 text-white rounded"
        >
          English
        </button>
        <button 
          onClick={() => setLanguage('he')}
          className="px-3 py-1 bg-blue-500 text-white rounded"
        >
          Hebrew
        </button>
        <button 
          onClick={() => setLanguage('ar')}
          className="px-3 py-1 bg-blue-500 text-white rounded"
        >
          Arabic
        </button>
      </div>
    </div>
  );
} 