import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { ShieldCheck, Heart, Star, AlertCircle, ShoppingBag } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/currency';
import { motion } from 'framer-motion';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { currency } = useCurrency();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { showToast } = useToast();
  const { addToCart } = useCart();
  const { t } = useLanguage();

  const isLiked = isInWishlist(product.id);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation();
    if (isLiked) {
      removeFromWishlist(product.id);
      showToast(t('toast_removed_wishlist'), 'info');
    } else {
      addToWishlist(product);
      showToast(t('toast_added_wishlist'));
    }
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.sizes.length === 1) {
       addToCart(product, product.sizes[0]);
       showToast(`${product.name} ${t('toast_added_cart')}`);
    } else {
       // Si plusieurs tailles, on redirige vers la page produit (comportement standard UX)
       // Ou on pourrait ouvrir une modale, mais la redirection est plus simple ici
       window.location.hash = `/product/${product.id}`;
    }
  };

  // Simulation de la rareté
  const isLowStock = Math.random() > 0.7; 
  const rating = (Math.random() * (5 - 4.5) + 4.5).toFixed(1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <Link to={`/product/${product.id}`} className="group block relative">
        <motion.div 
          className="relative overflow-hidden aspect-[3/4] bg-gray-100 mb-4 cursor-pointer"
          whileHover={{ y: -5, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.15)" }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
          
          {/* Wishlist Button */}
          <motion.button 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleWishlist}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/80 hover:bg-white transition-colors z-10 shadow-sm backdrop-blur-sm"
          >
            <Heart size={16} className={`transition-colors ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
          </motion.button>
          
          {/* QUICK ADD BUTTON (New Feature) */}
          <motion.button
             initial={{ opacity: 0, y: 10 }}
             whileHover={{ scale: 1.05 }}
             whileTap={{ scale: 0.95 }}
             onClick={handleQuickAdd}
             className="absolute bottom-4 right-4 p-3 bg-black text-white rounded-full shadow-lg z-10 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300 hidden md:flex items-center justify-center"
             title="Ajout rapide"
          >
            <ShoppingBag size={18} />
          </motion.button>

          {product.isNew && !isLowStock && (
            <span className="absolute top-3 left-3 bg-white/90 px-3 py-1 text-[10px] uppercase tracking-widest font-bold backdrop-blur-sm">
              Nouveauté
            </span>
          )}
          
          {/* URGENCE : Low Stock Badge */}
          {isLowStock && (
            <span className="absolute top-3 left-3 bg-red-600 text-white px-3 py-1 text-[10px] uppercase tracking-widest font-bold flex items-center gap-1 shadow-sm">
              <AlertCircle size={10} /> Rare
            </span>
          )}

          {product.category === 'luxury' && (
            <div className="absolute bottom-3 left-3 bg-kth-black/80 backdrop-blur-sm text-white px-2 py-1 rounded flex items-center gap-1">
              <ShieldCheck size={12} />
              <span className="text-[10px] font-medium tracking-wide">Authentifié</span>
            </div>
          )}
        </motion.div>
        
        <div className="space-y-1">
          <div className="flex justify-between items-baseline">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{product.brand}</span>
            {/* PREUVE SOCIALE */}
            <div className="flex items-center gap-1">
               <Star size={10} className="fill-black text-black" />
               <span className="text-[10px] font-bold">{rating}</span>
            </div>
          </div>
          <h3 className="font-serif text-lg leading-tight group-hover:text-black/70 transition-colors duration-300">{product.name}</h3>
          <div className="flex gap-2 items-center">
            <span className="text-sm font-medium">{formatPrice(product.price, currency)}</span>
            {product.originalPrice && (
              <span className="text-xs text-gray-400 line-through">{formatPrice(product.originalPrice, currency)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};