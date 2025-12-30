import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { db } from '../services/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

export const Contact = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: 'Information Produit', message: '' });
  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'messages'), {
        ...formData,
        status: 'new',
        createdAt: Timestamp.now()
      });
      setSubmitted(true);
    } catch (error) {
      console.error(error);
      alert("Erreur lors de l'envoi.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-kth-white">
      <div className="max-w-4xl mx-auto px-6 grid md:grid-cols-2 gap-12">
        <div>
          <h1 className="text-4xl font-serif mb-6">{t('contact_title')}</h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            {t('contact_intro')}
          </p>
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">{t('contact_email_title')}</h3>
              <p className="text-lg">concierge@kthshop.com</p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">{t('contact_press_title')}</h3>
              <p className="text-lg">press@kthshop.com</p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">{t('contact_hq_title')}</h3>
              <p className="text-gray-600">
                KTHshop HQ<br/>
                12 Avenue de la Mode<br/>
                75001 Paris, France
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 shadow-sm">
          {submitted ? (
            <div className="h-full flex flex-col justify-center items-center text-center animate-fade-in-up">
              <h3 className="text-2xl font-serif mb-4">{t('contact_form_success')}</h3>
              <p className="text-gray-600 mb-6">{t('contact_form_success_text')}</p>
              <button onClick={() => setSubmitted(false)} className="underline text-sm uppercase font-bold">Envoyer un autre message</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in-up">
              <div>
                <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('contact_label_name')}</label>
                <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" />
              </div>
              <div>
                <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('contact_label_email')}</label>
                <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" />
              </div>
              <div>
                <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('contact_label_subject')}</label>
                <select name="subject" value={formData.subject} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none bg-white">
                  <option>{t('contact_opt_info')}</option>
                  <option>{t('contact_opt_order')}</option>
                  <option>{t('contact_opt_return')}</option>
                  <option>{t('contact_opt_other')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('contact_label_message')}</label>
                <textarea required name="message" value={formData.message} onChange={handleChange} rows={5} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none"></textarea>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-kth-black text-white px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition disabled:opacity-50 flex justify-center items-center">
                {loading ? <Loader2 className="animate-spin" size={18} /> : t('contact_btn_send')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};