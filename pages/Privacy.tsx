import React from 'react';

export const Privacy = () => {
  return (
    <div className="pt-24 pb-20 min-h-screen bg-kth-white">
      <div className="max-w-3xl mx-auto px-6">
        <h1 className="text-3xl font-serif mb-8">Politique de Confidentialité</h1>
        <div className="bg-white p-8 shadow-sm space-y-6 text-sm text-gray-600 leading-relaxed">
          <section>
            <h2 className="text-lg font-bold text-black mb-2">1. Collecte de l'information</h2>
            <p>Nous recueillons des informations lorsque vous vous inscrivez sur notre site, lorsque vous vous connectez à votre compte, faites un achat, participez à un concours, et / ou lorsque vous vous déconnectez. Les informations recueillies incluent votre nom, votre adresse e-mail, numéro de téléphone, et/ou carte de crédit.</p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-black mb-2">2. Utilisation des informations</h2>
            <p>Toute les informations que nous recueillons auprès de vous peuvent être utilisées pour :</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Personnaliser votre expérience et répondre à vos besoins individuels</li>
              <li>Améliorer notre site Web</li>
              <li>Améliorer le service client et vos besoins de prise en charge</li>
              <li>Vous contacter par e-mail (suivi de commande)</li>
              <li>Administrer un concours, une promotion, ou une enquête</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-black mb-2">3. Protection des informations</h2>
            <p>Nous mettons en œuvre une variété de mesures de sécurité pour préserver la sécurité de vos informations personnelles. Nous utilisons un cryptage à la pointe de la technologie (SSL) pour protéger les informations sensibles transmises en ligne.</p>
          </section>
        </div>
      </div>
    </div>
  );
};