import React from 'react';
import { ShieldCheck, Search, FileCheck, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export const Authenticity = () => {
  const { t } = useLanguage();
  return (
    <div className="pt-24 pb-20 min-h-screen bg-kth-white">
      {/* Header */}
      <div className="bg-kth-black text-white py-20 text-center px-6">
        <ShieldCheck className="w-12 h-12 mx-auto mb-6 text-kth-sand" />
        <h1 className="text-4xl md:text-6xl font-serif mb-6">{t('auth_title')}</h1>
        <p className="text-gray-300 max-w-2xl mx-auto text-lg font-light">
          {t('auth_subtitle')}
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16">
        
        {/* Process Steps */}
        <div className="grid md:grid-cols-3 gap-12 mb-20">
          <div className="text-center">
            <div className="w-16 h-16 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-8 h-8 text-kth-black" />
            </div>
            <h3 className="font-serif text-xl mb-3">{t('auth_step1_title')}</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {t('auth_step1_text')}
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileCheck className="w-8 h-8 text-kth-black" />
            </div>
            <h3 className="font-serif text-xl mb-3">{t('auth_step2_title')}</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {t('auth_step2_text')}
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <Lock className="w-8 h-8 text-kth-black" />
            </div>
            <h3 className="font-serif text-xl mb-3">{t('auth_step3_title')}</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {t('auth_step3_text')}
            </p>
          </div>
        </div>

        {/* Content Block */}
        <div className="bg-white p-10 shadow-sm border-l-4 border-kth-black">
          <h2 className="text-2xl font-serif mb-4">{t('auth_charter_title')}</h2>
          <div className="space-y-4 text-gray-600 font-light">
            <p>
              {t('auth_charter_p1')}
            </p>
            <p>
              {t('auth_charter_p2')}
            </p>
            <p>
              {t('auth_charter_p3')}
            </p>
          </div>
          <div className="mt-8">
            <Link to="/catalog/luxury" className="bg-kth-black text-white px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 inline-block">
              {t('auth_cta')}
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};