import React, { useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { Category } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export const Catalog = () => {
  const { category } = useParams<{ category?: string }>();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q');
  const { products, loading } = useProducts();
  
  const [sortOption, setSortOption] = useState<string>('newest');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const { t } = useLanguage();

  const brands = useMemo(() => ['all', ...Array.from(new Set(products.map(p => p.brand)))], [products]);

  const filteredProducts = useMemo(() => {
    let filtered = products;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }

    if (category === 'luxury') {
      filtered = filtered.filter(p => p.category === 'luxury');
    } else if (category === 'daily') {
      filtered = filtered.filter(p => p.category === 'daily');
    } else if (category === 'new') {
      filtered = filtered.filter(p => p.isNew);
    }

    if (selectedBrand !== 'all') {
      filtered = filtered.filter(p => p.brand === selectedBrand);
    }

    switch (sortOption) {
      case 'price-asc':
        return [...filtered].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...filtered].sort((a, b) => b.price - a.price);
      case 'newest':
      default:
        return [...filtered].sort((a, b) => (a.isNew === b.isNew ? 0 : a.isNew ? -1 : 1));
    }
  }, [category, sortOption, selectedBrand, searchQuery, products]);

  const getPageTitle = () => {
    if (searchQuery) return `Recherche : "${searchQuery}"`;
    switch (category) {
      case 'luxury': return t('cat_title_luxury');
      case 'daily': return t('cat_title_daily');
      case 'new': return t('cat_title_new');
      default: return t('cat_title_all');
    }
  };

  const getPageDesc = () => {
    if (searchQuery) return `${filteredProducts.length} résultats trouvés.`;
    switch (category) {
      case 'luxury': return t('cat_desc_luxury');
      case 'daily': return t('cat_desc_daily');
      case 'new': return t('cat_desc_new');
      default: return t('cat_desc_all');
    }
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-kth-white">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="bg-white py-16 mb-8 border-b border-gray-100"
      >
        <div className="max-w-7xl mx-auto px-6 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3 block">KTH Shop</span>
          <h1 className="text-4xl md:text-5xl font-serif mb-4">{getPageTitle()}</h1>
          <p className="text-gray-500 max-w-xl mx-auto font-light">{getPageDesc()}</p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 pb-4 border-b border-gray-200 gap-4">
          <span className="text-sm text-gray-500 font-medium">{filteredProducts.length} {t('cat_articles')}</span>
          
          <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold text-gray-400">{t('cat_filter_brand')}</span>
              <select 
                value={selectedBrand} 
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="bg-transparent text-sm border-b border-gray-300 pb-1 outline-none cursor-pointer min-w-[120px]"
              >
                <option value="all">{t('cat_filter_all_brands')}</option>
                {brands.filter(b => b !== 'all').map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold text-gray-400">{t('cat_filter_sort')}</span>
              <select 
                value={sortOption} 
                onChange={(e) => setSortOption(e.target.value)}
                className="bg-transparent text-sm border-b border-gray-300 pb-1 outline-none cursor-pointer"
              >
                <option value="newest">{t('cat_sort_newest')}</option>
                <option value="price-asc">{t('cat_sort_price_asc')}</option>
                <option value="price-desc">{t('cat_sort_price_desc')}</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
           <div className="text-center py-20"><Loader2 className="animate-spin mx-auto w-8 h-8 text-gray-300"/></div>
        ) : filteredProducts.length > 0 ? (
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1 }
              }
            }}
            className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12"
          >
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-20">
            <p className="text-xl font-serif text-gray-400">{t('cat_no_results')}</p>
            <button 
              onClick={() => { setSelectedBrand('all'); setSortOption('newest'); }}
              className="mt-4 text-xs font-bold uppercase underline"
            >
              {t('cat_reset')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};