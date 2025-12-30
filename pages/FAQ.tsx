import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export const FAQ = () => {
  const { t } = useLanguage();
  return (
    <div className="pt-24 pb-20 min-h-screen bg-kth-white">
      <div className="max-w-3xl mx-auto px-6">
        <h1 className="text-4xl font-serif text-center mb-12">{t('faq_title')}</h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-serif border-b border-gray-200 pb-2 mb-4">{t('faq_sec_shipping')}</h2>
            <div className="space-y-4">
              <details className="group bg-white p-4 shadow-sm cursor-pointer">
                <summary className="font-bold text-sm uppercase tracking-wide list-none flex justify-between items-center">
                  {t('faq_q1')}
                  <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-4 text-sm text-gray-600 leading-relaxed">
                  {t('faq_a1')}
                </p>
              </details>
              
              <details className="group bg-white p-4 shadow-sm cursor-pointer">
                <summary className="font-bold text-sm uppercase tracking-wide list-none flex justify-between items-center">
                  {t('faq_q2')}
                  <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-4 text-sm text-gray-600 leading-relaxed">
                  {t('faq_a2')}
                </p>
              </details>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-serif border-b border-gray-200 pb-2 mb-4">{t('faq_sec_auth')}</h2>
            <div className="space-y-4">
              <details className="group bg-white p-4 shadow-sm cursor-pointer">
                <summary className="font-bold text-sm uppercase tracking-wide list-none flex justify-between items-center">
                  {t('faq_q3')}
                  <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-4 text-sm text-gray-600 leading-relaxed">
                  {t('faq_a3')}
                </p>
              </details>

              <details className="group bg-white p-4 shadow-sm cursor-pointer">
                <summary className="font-bold text-sm uppercase tracking-wide list-none flex justify-between items-center">
                  {t('faq_q4')}
                  <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-4 text-sm text-gray-600 leading-relaxed">
                  {t('faq_a4')}
                </p>
              </details>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-serif border-b border-gray-200 pb-2 mb-4">{t('faq_sec_return')}</h2>
            <div className="space-y-4">
              <details className="group bg-white p-4 shadow-sm cursor-pointer">
                <summary className="font-bold text-sm uppercase tracking-wide list-none flex justify-between items-center">
                  {t('faq_q5')}
                  <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="mt-4 text-sm text-gray-600 leading-relaxed">
                  {t('faq_a5')}
                </p>
              </details>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};