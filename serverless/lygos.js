/**
 * CODE À DÉPLOYER SUR HOSTINGER HORIZON (Node.js)
 * 
 * Variables d'environnement à configurer dans Hostinger :
 * - LYGOS_API_KEY : Votre clé API privée Lygos
 * - LYGOS_API_URL : https://api.lygosapp.com (ou sandbox)
 * - CLIENT_URL : L'URL de votre site frontend (ex: https://kthshop.com)
 */

const https = require('https');

// Helper pour les requêtes HTTPS
const request = (url, options, data) => {
  return new Promise((resolve, reject) => {
    const req = https.request(url, options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          resolve(body);
        }
      });
    });
    req.on('error', (e) => reject(e));
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
};

exports.handler = async (event) => {
  const { path, method, body } = event;
  const LYGOS_KEY = process.env.LYGOS_API_KEY;
  const API_URL = process.env.LYGOS_API_URL || 'https://api.lygosapp.com';
  const RETURN_URL = `${process.env.CLIENT_URL || 'http://localhost:3000'}/#/checkout`;

  // Headers CORS pour autoriser le frontend
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (method === 'OPTIONS') {
    return { statusCode: 204, headers };
  }

  try {
    // 1. INITIALISATION DU PAIEMENT (POST /v1/gateway)
    if (path === '/payment/initiate' && method === 'POST') {
      const payload = JSON.parse(body);
      
      const lygosPayload = {
        amount: payload.amount,
        currency: 'XAF', // Force XAF pour Lygos
        customer: payload.customer, // Email
        phone: payload.phone,
        cancel_url: `${RETURN_URL}?status=cancelled`,
        return_url: `${RETURN_URL}?status=completed` 
        // Lygos ajoutera &order_id=... ou &token=... au retour
      };

      const result = await request(`${API_URL}/v1/gateway`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${LYGOS_KEY}`,
          'Content-Type': 'application/json'
        }
      }, lygosPayload);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          redirect_url: result.redirect_url, // URL de paiement Lygos
          order_id: result.token // ou result.order_id selon API
        })
      };
    }

    // 2. VÉRIFICATION DU PAIEMENT (GET /payment/verify/:id)
    if (path.startsWith('/payment/verify/') && method === 'GET') {
      const orderId = path.split('/').pop();

      const result = await request(`${API_URL}/v1/gateway/payin/${orderId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${LYGOS_KEY}`
        }
      });

      // Mapping du statut Lygos vers notre app
      const status = result.status === 'successful' ? 'success' : 'failed';

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          status: status,
          amount: result.amount,
          transaction_id: result.transaction_id
        })
      };
    }

    return { statusCode: 404, headers, body: JSON.stringify({ error: 'Not Found' }) };

  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal Server Error', details: error.message })
    };
  }
};