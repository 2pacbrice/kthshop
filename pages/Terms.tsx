import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export const Terms = () => {
  const { t } = useLanguage();
  return (
    <div className="pt-24 pb-20 min-h-screen bg-kth-white">
      <div className="max-w-3xl mx-auto px-6">
        <h1 className="text-3xl font-serif mb-8">Conditions Générales de Vente (CGV)</h1>
        <div className="bg-white p-8 shadow-sm space-y-6 text-sm text-gray-600 leading-relaxed">
          <p className="font-bold text-black">Dernière mise à jour : 10 Octobre 2023</p>
          
          <section>
            <h2 className="text-lg font-bold text-black mb-2">1. Objet</h2>
            <p>Les présentes conditions régissent les ventes par la société KTHshop de vêtements de luxe de seconde main et de prêt-à-porter neuf.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-black mb-2">2. Prix</h2>
            <p>Les prix de nos produits sont indiqués en euros (ou devise locale convertie) toutes taxes comprises (TTC), sauf indication contraire et hors frais de traitement et d'expédition.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-black mb-2">3. Commandes</h2>
            <p>KTHshop se réserve le droit de ne pas enregistrer un paiement et de ne pas confirmer une commande pour quelque raison que ce soit, et plus particulièrement en cas de problème d'approvisionnement (pièce unique vendue simultanément) ou en cas de difficulté concernant la commande reçue.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-black mb-2">4. Authenticité & État</h2>
            <p>Les produits "Luxe" sont certifiés authentiques. Les défauts éventuels sont mentionnés explicitement. Les produits "Daily" sont neufs.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-black mb-2">5. Retours</h2>
            <p>Vous disposez d'un délai de 30 jours pour retourner vos articles. Les articles doivent être non portés, avec leurs étiquettes d'origine. Pour le luxe, l'étiquette de sécurité "KTH Verified" ne doit pas être rompue.</p>
          </section>
        </div>
      </div>
    </div>
  );
};