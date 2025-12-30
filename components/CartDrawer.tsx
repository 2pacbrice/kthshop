import React from 'react';
import { X, Trash2, Lock, Truck, Gift } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../utils/currency';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export const CartDrawer = () => {
  const { isCartOpen, setIsCartOpen, items, removeFromCart, cartTotal } = useCart();
  const { currency } = useCurrency();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  // Seuil livraison gratuite (exemple: 200€)
  const FREE_SHIPPING_THRESHOLD = 200;
  const progress = Math.min((cartTotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const remaining = FREE_SHIPPING_THRESHOLD - cartTotal;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black z-50"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-y-0 right-0 max-w-md w-full bg-kth-white z-50 shadow-2xl flex flex-col"
          >
            <div className="p-6 flex justify-between items-center border-b border-gray-200">
              <h2 className="text-xl font-serif">{t('cart_title')}</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition">
                <X size={24} />
              </button>
            </div>

            {/* GAMIFICATION: BARRE LIVRAISON GRATUITE */}
            <div className="bg-gray-50 p-4 border-b border-gray-200">
              {remaining > 0 ? (
                <p className="text-xs text-gray-600 mb-2 text-center">
                  Plus que <span className="font-bold text-black">{formatPrice(remaining, currency)}</span> pour la livraison offerte !
                </p>
              ) : (
                <p className="text-xs text-green-700 font-bold mb-2 text-center flex items-center justify-center gap-1">
                  <Gift size={14} /> Félicitations ! Livraison offerte.
                </p>
              )}
              <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-black h-1.5 rounded-full transition-all duration-500" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                  <p>{t('cart_empty')}</p>
                </div>
              ) : (
                items.map((item) => (
                  <div key={`${item.id}-${item.selectedSize}`} className="flex space-x-4">
                    <img src={item.image} alt={item.name} className="w-20 h-28 object-cover bg-gray-100" />
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wide text-gray-500">{item.brand}</p>
                          <h3 className="font-serif text-sm mt-1">{item.name}</h3>
                          <p className="text-xs text-gray-500 mt-1">Size : {item.selectedSize}</p>
                        </div>
                        <p className="font-medium text-sm">{formatPrice(item.price, currency)}</p>
                      </div>
                      <div className="flex justify-between items-end mt-4">
                        <span className="text-xs text-gray-500">Qt: {item.quantity}</span>
                        <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 transition">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-gray-200 bg-white">
                <div className="flex justify-between mb-4 text-sm">
                  <span>{t('cart_subtotal')}</span>
                  <span>{formatPrice(cartTotal, currency)}</span>
                </div>
                <div className="flex justify-between mb-6 text-lg font-serif font-bold">
                  <span>{t('cart_total')}</span>
                  <span>{formatPrice(cartTotal, currency)}</span>
                </div>
                <button 
                  onClick={handleCheckout}
                  className="w-full bg-kth-black text-white py-4 uppercase tracking-widest text-xs font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                  <Lock size={14} />
                  {t('cart_checkout')}
                </button>
                
                <div className="grid grid-cols-2 gap-2 mt-4 text-[10px] text-gray-500 text-center">
                   <div className="flex items-center justify-center gap-1 bg-gray-50 py-2 rounded">
                      <Truck size={12}/> Expédition 24h
                   </div>
                   <div className="flex items-center justify-center gap-1 bg-gray-50 py-2 rounded">
                      <Lock size={12}/> Paiement Sécurisé
                   </div>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};