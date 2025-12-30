import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import { ProductCard } from '../components/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Wishlist = () => {
  const { wishlistItems } = useWishlist();
  const { t } = useLanguage();

  return (
    <div className="pt-24 pb-20 min-h-screen bg-kth-white">
      <div className="bg-white py-16 mb-8 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <Heart className="w-10 h-10 mx-auto mb-4 text-kth-stone" />
          <h1 className="text-4xl font-serif mb-4">{t('wishlist_title')}</h1>
          <p className="text-gray-500 max-w-xl mx-auto font-light">
            {wishlistItems.length} {t('wishlist_items')}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        {wishlistItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
            {wishlistItems.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-lg text-gray-500 mb-8">{t('wishlist_empty')}</p>
            <Link to="/catalog/all" className="bg-kth-black text-white px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition">
              {t('checkout_continue_shopping')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};