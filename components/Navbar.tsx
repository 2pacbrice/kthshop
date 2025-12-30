import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Search, Heart, User, ShieldAlert } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { Currency } from '../types';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { itemCount, setIsCartOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const { currency, setCurrency } = useCurrency();
  const { language, setLanguage, t } = useLanguage();
  const { isAuthenticated, user, isAdmin } = useAuth();
  
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog/all?q=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
    }
  };

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-kth-white/95 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-kth-black p-2">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Logo */}
          <Link to="/" className="text-3xl font-serif font-medium tracking-tight text-kth-black absolute left-1/2 transform -translate-x-1/2 lg:static lg:transform-none">
            KTH<span className="font-light text-sm ml-1 uppercase tracking-widest text-gray-500">shop</span>
          </Link>

          {/* Desktop Nav - Architecture KTH */}
          <div className="hidden lg:flex space-x-8 items-center">
            <Link to="/catalog/new" className="text-xs uppercase font-bold tracking-widest hover:text-kth-stone transition-colors relative group">
              {t('nav_new')}
              <span className="absolute -bottom-1 left-0 w-0 h-px bg-kth-black transition-all group-hover:w-full"></span>
            </Link>
            <Link to="/catalog/luxury" className="text-xs uppercase font-bold tracking-widest hover:text-kth-stone transition-colors">
              {t('nav_luxury')}
            </Link>
            <Link to="/catalog/daily" className="text-xs uppercase font-bold tracking-widest hover:text-kth-stone transition-colors">
              {t('nav_daily')}
            </Link>
            <Link to="/catalog/all" className="text-xs uppercase font-bold tracking-widest hover:text-kth-stone transition-colors">
              {t('nav_brands')}
            </Link>
            {isAdmin && (
               <Link to="/admin" className="text-xs uppercase font-bold tracking-widest text-red-600 hover:text-red-800 transition-colors flex items-center gap-1">
                 <ShieldAlert size={14} /> Admin
               </Link>
            )}
          </div>

          {/* Icons */}
          <div className="flex items-center space-x-4 text-kth-black">
            
            {/* Search Bar (Expandable) */}
            <div className={`hidden lg:flex items-center transition-all duration-300 ${searchOpen ? 'w-48' : 'w-8'}`}>
               {searchOpen ? (
                 <form onSubmit={handleSearch} className="flex items-center border-b border-black w-full">
                   <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search..." 
                    className="bg-transparent outline-none text-xs w-full pb-1"
                    autoFocus
                   />
                   <button type="button" onClick={() => setSearchOpen(false)}><X size={14} /></button>
                 </form>
               ) : (
                 <button onClick={() => setSearchOpen(true)} className="p-2 hover:text-kth-stone transition">
                   <Search size={20} />
                 </button>
               )}
            </div>

            {/* Language & Currency */}
            <div className="hidden lg:flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
               <button onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')} className="hover:text-kth-stone">
                 {language}
               </button>
               <span className="text-gray-300">|</span>
               <button onClick={() => setCurrency(currency === 'EUR' ? 'XAF' : 'EUR')} className="hover:text-kth-stone">
                 {currency}
               </button>
            </div>

            {/* Account Icon */}
            <Link to={isAuthenticated ? "/account" : "/login"} className="p-2 hover:text-kth-stone transition hidden lg:block" title={isAuthenticated ? user?.firstName : "Compte"}>
              <User size={20} className={isAuthenticated ? "fill-black" : ""} />
            </Link>

            {/* Wishlist Icon */}
            <Link to="/wishlist" className="p-2 relative hover:text-kth-stone transition hidden lg:block">
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 bg-kth-black text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button onClick={() => setIsCartOpen(true)} className="p-2 relative hover:text-kth-stone transition">
              <ShoppingBag size={20} />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-kth-black text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="absolute top-full left-0 w-full h-screen bg-kth-white z-40 flex flex-col p-8 space-y-6 animate-fade-in-down overflow-y-auto">
          <form onSubmit={handleSearch} className="relative mb-6">
            <input 
              type="text" 
              placeholder="Rechercher un produit..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border-b border-black bg-transparent py-2 pl-2 outline-none text-xl font-serif"
            />
            <button type="submit" className="absolute right-0 top-2"><Search size={20} /></button>
          </form>

          <Link to="/catalog/new" className="text-2xl font-serif">{t('nav_new')}</Link>
          <Link to="/catalog/luxury" className="text-2xl font-serif text-kth-black">{t('nav_luxury')}</Link>
          <Link to="/catalog/daily" className="text-2xl font-serif text-gray-600">{t('nav_daily')}</Link>
          {isAdmin && (
            <Link to="/admin" className="text-xl font-serif text-red-600 flex items-center gap-2">
              <ShieldAlert size={18} /> Admin Panel
            </Link>
          )}
          <Link to={isAuthenticated ? "/account" : "/login"} className="text-xl font-serif text-gray-400 flex items-center gap-2">
            <User size={18} /> {isAuthenticated ? 'Mon Compte' : 'Connexion'}
          </Link>
          
          <div className="border-t border-gray-200 pt-8 mt-4 flex justify-between">
            {/* ... (Reste inchangé) ... */}
          </div>
        </div>
      )}
    </nav>
  );
};