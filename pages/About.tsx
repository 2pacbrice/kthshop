import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export const About = () => {
  const { t } = useLanguage();

  return (
    <div className="pt-24 pb-20 min-h-screen bg-kth-white">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-16 animate-fade-in-up">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 block">{t('about_mission')}</span>
          <h1 className="text-4xl md:text-5xl font-serif mb-8">{t('about_title')}</h1>
        </div>

        <div className="prose prose-lg mx-auto text-gray-600 font-light leading-relaxed space-y-8">
          <p>
            <span className="font-serif text-2xl text-black block mb-2 float-left mr-2">K</span>
            {t('about_p1')}
          </p>
          
          <p>
            {t('about_p2')}
          </p>

          <div className="my-12 p-8 bg-white border-l-4 border-kth-stone italic font-serif text-xl text-black">
            {t('about_quote')}
          </div>

          <h3 className="text-2xl font-serif text-black mt-12 mb-4">{t('about_promise_title')}</h3>
          <ul className="list-none space-y-4 pl-0">
            <li className="flex gap-4 items-start">
              <span className="font-bold text-black min-w-[120px]">{t('about_promise_auth')}</span>
              <span>{t('about_promise_auth_text')}</span>
            </li>
            <li className="flex gap-4 items-start">
              <span className="font-bold text-black min-w-[120px]">{t('about_promise_select')}</span>
              <span>{t('about_promise_select_text')}</span>
            </li>
            <li className="flex gap-4 items-start">
              <span className="font-bold text-black min-w-[120px]">{t('about_promise_trust')}</span>
              <span>{t('about_promise_trust_text')}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};