import React, { useState } from 'react';
import { Instagram, Facebook, Twitter, ShieldCheck, Check, CreditCard, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { db } from '../services/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';

export const Footer = () => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    try {
      await addDoc(collection(db, 'subscribers'), {
        email: email,
        subscribedAt: Timestamp.now()
      });
      setStatus('success');
      setEmail('');
    } catch (error) {
      console.error("Erreur newsletter:", error);
      setStatus('idle');
      alert("Erreur lors de l'inscription.");
    }
  };

  return (
    <footer className="bg-white border-t border-gray-100 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <h3 className="text-2xl font-serif font-bold mb-6 tracking-tight">KTHshop</h3>
            <p className="text-sm text-gray-500 leading-relaxed mb-6 font-light">
              {t('footer_desc')}
            </p>
            <div className="flex space-x-4 text-gray-400">
              <Instagram size={20} className="hover:text-kth-black cursor-pointer transition" />
              <Facebook size={20} className="hover:text-kth-black cursor-pointer transition" />
              <Twitter size={20} className="hover:text-kth-black cursor-pointer transition" />
            </div>
          </div>
          
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-6">{t('footer_col_collections')}</h4>
            <ul className="space-y-3 text-sm text-gray-500 font-light">
              <li><Link to="/catalog/new" className="hover:text-kth-black transition">{t('nav_new')}</Link></li>
              <li><Link to="/catalog/luxury" className="hover:text-kth-black transition">{t('nav_luxury')}</Link></li>
              <li><Link to="/catalog/daily" className="hover:text-kth-black transition">{t('nav_daily')}</Link></li>
              <li><Link to="/catalog/all" className="hover:text-kth-black transition">{t('nav_brands')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-6">{t('footer_col_help')}</h4>
            <ul className="space-y-3 text-sm text-gray-500 font-light">
              <li><Link to="/authenticity" className="hover:text-kth-black transition flex items-center gap-2"><ShieldCheck size={14}/> {t('nav_auth')}</Link></li>
              <li><Link to="/faq" className="hover:text-kth-black transition">{t('checkout_step_shipping')}</Link></li>
              <li><Link to="/faq" className="hover:text-kth-black transition">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-kth-black transition">{t('contact_title')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-6">{t('footer_newsletter')}</h4>
            <p className="text-xs text-gray-500 mb-4 font-light">{t('footer_newsletter_text')}</p>
            
            {status === 'success' ? (
              <div className="text-green-600 flex items-center gap-2 text-sm font-medium">
                <Check size={16} /> Inscrit avec succès !
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex border-b border-gray-300 pb-2">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('footer_email_placeholder')} 
                  className="bg-transparent w-full outline-none text-sm placeholder-gray-400" 
                  required
                />
                <button type="submit" disabled={status === 'loading'} className="text-xs uppercase font-bold text-kth-black hover:text-gray-600 transition disabled:opacity-50">
                  {status === 'loading' ? '...' : t('footer_ok')}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400 font-light">
          <p>&copy; 2024 KTHshop. {t('footer_rights')}</p>
          
          {/* VISUAL PAYMENT LOGOS */}
          <div className="flex items-center gap-3 my-4 md:my-0 grayscale opacity-60">
             <div className="flex flex-col items-center">
               <CreditCard size={20} />
               <span className="text-[9px] uppercase">Carte</span>
             </div>
             <div className="h-4 w-px bg-gray-300 mx-1"></div>
             <div className="flex flex-col items-center">
               <Smartphone size={20} />
               <span className="text-[9px] uppercase">Mobile Money</span>
             </div>
             <div className="h-4 w-px bg-gray-300 mx-1"></div>
             <span className="text-[9px] border border-gray-300 px-1 rounded">SSL SECURE</span>
          </div>

          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/terms" className="cursor-pointer hover:text-gray-600">{t('footer_legal')}</Link>
            <Link to="/privacy" className="cursor-pointer hover:text-gray-600">{t('footer_privacy')}</Link>
            <Link to="/terms" className="cursor-pointer hover:text-gray-600">{t('footer_terms')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};