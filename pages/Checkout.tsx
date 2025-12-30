import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice, convertPrice } from '../utils/currency';
import { initiatePayment, verifyPayment, IS_SANDBOX } from '../services/payment';
import { Lock, CreditCard, CheckCircle, MapPin, Smartphone, ArrowRight, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

type CheckoutStep = 'shipping' | 'payment' | 'verifying' | 'success' | 'error';

const SHIPPING_RULES = {
  FR: { cost: 10, freeThreshold: 200 },
  EU: { cost: 15, freeThreshold: 200 },
  AFRICA: { cost: 15, freeThreshold: 150 },
  INTL: { cost: 25, freeThreshold: 300 }
};

export const Checkout = () => {
  const { items, cartTotal, clearCart } = useCart();
  const { currency, setCurrency } = useCurrency();
  const { t } = useLanguage();
  const { addOrder, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [step, setStep] = useState<CheckoutStep>('shipping');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'orange_money' | 'mtn_money' | ''>('');
  
  const hasVerified = useRef(false);

  const [formData, setFormData] = useState({
    email: user?.email || '',
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    address: '',
    city: '',
    postalCode: '',
    country: 'France',
    phone: ''
  });

  const getShippingCost = () => {
    let rule = SHIPPING_RULES.INTL;
    if (formData.country === 'France') rule = SHIPPING_RULES.FR;
    else if (['Belgique', 'Allemagne', 'Italie', 'Espagne'].includes(formData.country)) rule = SHIPPING_RULES.EU;
    else if (['Cameroun', 'Sénégal', 'Côte d\'Ivoire', 'Mali'].includes(formData.country)) rule = SHIPPING_RULES.AFRICA;

    if (cartTotal >= rule.freeThreshold) return 0;
    return rule.cost;
  };

  const shippingCostEur = getShippingCost();
  const finalTotalEur = cartTotal + shippingCostEur;
  const convertedTotal = convertPrice(finalTotalEur, currency);

  useEffect(() => {
    const orderId = searchParams.get('order_id');
    const status = searchParams.get('status');

    if (status === 'cancelled') {
      setStep('error');
      setErrorMessage("Vous avez annulé le paiement.");
      setLoading(false);
      return;
    }

    if (orderId) {
      if (hasVerified.current) return;
      
      setStep('verifying');
      hasVerified.current = true;

      const verifyLygosTransaction = async () => {
        try {
          await new Promise(r => setTimeout(r, 1500)); // Petit délai pour UX
          const result = await verifyPayment(orderId);
          
          if (result.status === 'success') {
            await addOrder(items, finalTotalEur);
            clearCart();
            setStep('success');
            // Nettoyage URL propre
            navigate('/checkout', { replace: true });
          } else {
            setStep('error');
            setErrorMessage("La transaction n'a pas été trouvée ou a échoué (Problème réseau ou annulation).");
          }
        } catch (error) {
          console.error(error);
          setStep('error');
          setErrorMessage("Erreur de connexion lors de la vérification.");
        } finally {
          setLoading(false);
        }
      };
      
      verifyLygosTransaction();
    }
  }, [searchParams, navigate, clearCart, items, finalTotalEur, addOrder]);

  useEffect(() => {
    const xafCountries = ['Cameroun'];
    const africanCountries = [...xafCountries, 'Sénégal', 'Côte d\'Ivoire', 'Mali'];

    if (africanCountries.includes(formData.country) && currency !== 'XAF' && currency !== 'XOF') {
      if (xafCountries.includes(formData.country)) setCurrency('XAF');
      else setCurrency('XOF');
    } else if (!africanCountries.includes(formData.country) && formData.country !== 'France' && (currency === 'XAF' || currency === 'XOF')) {
       setCurrency('EUR');
    }
  }, [formData.country]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('payment');
    window.scrollTo(0, 0);
  };

  const processLygosPayment = async () => {
    setLoading(true);
    setErrorMessage('');
    
    try {
      if (!paymentMethod) { setLoading(false); return; }

      const response = await initiatePayment(
        Math.round(convertedTotal), 
        currency as string,
        formData.email,
        formData.phone,
        paymentMethod
      );

      if (response.redirect_url) {
        // Redirection vers la page de paiement (ou simulation sandbox)
        window.location.href = response.redirect_url;
      } else {
        throw new Error("L'URL de paiement est vide.");
      }
      
    } catch (error: any) {
      setErrorMessage(error.message || "Impossible d'initialiser le paiement.");
      setLoading(false);
    }
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    processLygosPayment();
  };

  const handleRetry = () => {
    // Réinitialisation complète pour permettre une nouvelle tentative propre
    setStep('payment');
    setErrorMessage('');
    hasVerified.current = false;
    // Nettoie les paramètres URL pour éviter de re-déclencher la vérification échouée
    setSearchParams({});
    navigate('/checkout', { replace: true });
  };

  if (step === 'verifying') {
    return (
      <div className="pt-32 pb-20 min-h-screen flex flex-col items-center justify-center bg-kth-white text-center px-4">
        <Loader2 className="w-16 h-16 text-kth-black animate-spin mb-6" />
        <h1 className="text-2xl font-serif mb-2">Vérification du paiement...</h1>
        <p className="text-gray-500">Ne fermez pas cette page, nous sécurisons votre commande.</p>
      </div>
    );
  }

  if (step === 'error') {
    return (
      <div className="pt-32 pb-20 min-h-screen flex flex-col items-center justify-center bg-kth-white text-center px-4 animate-fade-in-up">
        <div className="bg-red-50 p-6 rounded-full mb-6">
          <AlertCircle className="w-12 h-12 text-red-500" />
        </div>
        <h1 className="text-2xl font-serif mb-4 text-gray-900">{t('checkout_payment_failed')}</h1>
        <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">{errorMessage}</p>
        
        <div className="flex gap-4">
          <button onClick={handleRetry} className="bg-black text-white px-8 py-4 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition shadow-lg flex items-center gap-2">
            <RefreshCw size={14} /> {t('checkout_retry')}
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0 && step !== 'success') {
    return (
      <div className="pt-32 pb-20 min-h-screen text-center flex flex-col items-center justify-center">
        <h1 className="text-2xl font-serif mb-4">{t('cart_empty')}</h1>
        <Link to="/catalog/all" className="text-xs font-bold uppercase underline hover:text-gray-600">
          Découvrir nos collections
        </Link>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center bg-kth-white">
        <div className="text-center p-8 max-w-md animate-fade-in-up">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
          <h1 className="text-3xl font-serif mb-4">{t('checkout_payment_success')}</h1>
          <p className="text-gray-600 mb-8">
            Merci pour votre achat chez KTHshop.<br/>
            Un email de confirmation a été envoyé à {formData.email}.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/account" className="bg-white border border-black text-black px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-gray-50 transition">
              Voir ma commande
            </Link>
            <Link to="/" className="bg-kth-black text-white px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition">
              {t('checkout_continue_shopping')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* ... (Reste du code identique : Formulaires Shipping et Payment) ... */}
          <div className="lg:col-span-7">
            <div className="flex items-center mb-8 text-sm">
              <span className={`font-bold ${step === 'shipping' ? 'text-black' : 'text-gray-400'}`}>1. {t('checkout_step_shipping')}</span>
              <div className="w-8 h-px bg-gray-300 mx-4"></div>
              <span className={`font-bold ${step === 'payment' ? 'text-black' : 'text-gray-400'}`}>2. {t('checkout_step_payment')}</span>
            </div>

            {step === 'shipping' && (
              <form onSubmit={handleShippingSubmit} className="bg-white p-8 shadow-sm animate-fade-in-up">
                <h2 className="text-xl font-serif mb-6 flex items-center gap-2">
                  <MapPin size={20} /> {t('checkout_title_shipping')}
                </h2>
                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('form_email')}</label>
                    <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" placeholder="votre@email.com" />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('form_firstname')}</label>
                    <input required type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('form_lastname')}</label>
                    <input required type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('form_address')}</label>
                    <input required type="text" name="address" value={formData.address} onChange={handleInputChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" placeholder="123 rue de la Mode" />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('form_city')}</label>
                    <input required type="text" name="city" value={formData.city} onChange={handleInputChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('form_zip')}</label>
                    <input required type="text" name="postalCode" value={formData.postalCode} onChange={handleInputChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('form_country')}</label>
                    <select name="country" value={formData.country} onChange={handleInputChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none bg-white">
                      <option value="France">France</option>
                      <option value="Belgique">Belgique</option>
                      <option value="Cameroun">Cameroun</option>
                      <option value="Sénégal">Sénégal</option>
                      <option value="USA">USA</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs uppercase font-bold text-gray-500 mb-2">{t('form_phone')}</label>
                    <input required type="tel" name="phone" value={formData.phone} onChange={handleInputChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" placeholder="+33 6..." />
                  </div>
                </div>
                <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
                  <button type="submit" className="bg-kth-black text-white px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition">
                    {t('checkout_btn_continue')}
                  </button>
                </div>
              </form>
            )}

            {step === 'payment' && (
              <form onSubmit={handlePaymentSubmit} className="bg-white p-8 shadow-sm animate-fade-in-up">
                <h2 className="text-xl font-serif mb-6 flex items-center gap-2">
                   {t('checkout_title_payment')}
                </h2>
                
                {errorMessage && (
                  <div className="bg-red-50 text-red-600 p-4 mb-6 rounded text-sm flex items-center gap-2 animate-fade-in-down">
                    <AlertCircle size={16} /> {errorMessage}
                  </div>
                )}

                <h3 className="text-sm font-bold mb-4 uppercase tracking-widest">{t('checkout_choose_method')}</h3>
                
                <div className="space-y-4 mb-8">
                  {/* Option CARTE BANCAIRE (Disponible pour tous) */}
                  <label className={`block border p-4 cursor-pointer transition-all ${paymentMethod === 'card' ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <div className="flex items-center gap-4">
                      <input 
                        type="radio" 
                        name="payment" 
                        value="card" 
                        checked={paymentMethod === 'card'} 
                        onChange={() => setPaymentMethod('card')}
                        className="accent-black w-4 h-4" 
                      />
                      <div className="flex-1">
                        <span className="font-medium">{t('checkout_method_card')}</span>
                        {IS_SANDBOX && <span className="ml-2 text-[10px] bg-yellow-100 text-yellow-800 px-1 rounded">TEST MODE</span>}
                      </div>
                      <CreditCard size={24} className="text-gray-400" />
                    </div>
                  </label>

                  {/* Options MOBILE MONEY */}
                  {(currency === 'XAF' || currency === 'XOF') && (
                    <>
                      <label className={`block border p-4 cursor-pointer transition-all ${paymentMethod === 'orange_money' ? 'border-black bg-gray-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <div className="flex items-center gap-4">
                          <input 
                            type="radio" 
                            name="payment" 
                            value="orange_money" 
                            checked={paymentMethod === 'orange_money'} 
                            onChange={() => setPaymentMethod('orange_money')}
                            className="accent-black w-4 h-4" 
                          />
                          <div className="flex-1">
                            <span className="font-bold text-orange-500">{t('checkout_method_om')}</span>
                            {IS_SANDBOX && <span className="ml-2 text-[10px] bg-yellow-100 text-yellow-800 px-1 rounded">TEST MODE</span>}
                          </div>
                          <Smartphone size={24} className="text-gray-400" />
                        </div>
                      </label>
                    </>
                  )}
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100 flex justify-between items-center">
                  <button type="button" onClick={() => setStep('shipping')} className="text-xs font-bold uppercase text-gray-500 hover:text-black">
                    {t('checkout_return')}
                  </button>
                  <button 
                    type="submit" 
                    disabled={loading || !paymentMethod}
                    className="bg-kth-black text-white px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading 
                      ? 'Traitement...' 
                      : `${t('checkout_btn_pay')} ${formatPrice(finalTotalEur, currency)}`
                    }
                    {!loading && <Lock size={14} />}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white p-8 shadow-sm sticky top-28">
              <h3 className="text-lg font-serif mb-6">{t('checkout_summary')}</h3>
              <div className="space-y-4 mb-6 max-h-80 overflow-y-auto pr-2">
                {items.map((item) => (
                  <div key={`${item.id}-${item.selectedSize}`} className="flex gap-4">
                    <div className="relative w-16 h-20 bg-gray-100 shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      <span className="absolute -top-2 -right-2 bg-gray-500 text-white w-5 h-5 rounded-full text-xs flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.brand} - {item.selectedSize}</p>
                    </div>
                    <p className="text-sm font-medium">{formatPrice(item.price * item.quantity, currency)}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>{t('cart_subtotal')}</span>
                  <span>{formatPrice(cartTotal, currency)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>{t('checkout_step_shipping')}</span>
                  <span className={shippingCostEur === 0 ? "text-green-600" : ""}>
                    {shippingCostEur === 0 ? t('checkout_shipping_free') : formatPrice(shippingCostEur, currency)}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 mt-4 flex justify-between items-center">
                <span className="font-serif text-xl">{t('cart_total')}</span>
                <span className="font-serif text-xl font-bold">{formatPrice(finalTotalEur, currency)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};