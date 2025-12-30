import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, Star, ArrowRight } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { ProductCard } from '../components/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';

// Constantes d'animation Luxe
const EASE_LUXURY = [0.22, 1, 0.36, 1]; // Custom Bezier

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.8, ease: EASE_LUXURY }
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2
    }
  }
};

export const Home = () => {
  const { products } = useProducts();
  const { t } = useLanguage();
  
  const newArrivals = products.filter(p => p.isNew).slice(0, 4);

  return (
    <div className="min-h-screen bg-kth-white overflow-hidden">
      
      {/* 1. HERO MINIMALISTE - STATEMENT DE MARQUE */}
      <section className="relative h-screen w-full overflow-hidden">
        <div className="absolute inset-0">
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 10, ease: "linear" }} // Effet Ken Burns lent
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=2000" 
            alt="KTHshop Campaign" 
            className="w-full h-full object-cover grayscale-[20%]"
          />
          <div className="absolute inset-0 bg-black/20" />
        </div>
        
        <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-4">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0, y: 40 },
              visible: { 
                opacity: 1, 
                y: 0,
                transition: { 
                  duration: 1, 
                  ease: EASE_LUXURY,
                  staggerChildren: 0.3 
                }
              }
            }}
          >
            <motion.h1 
              variants={fadeInUp}
              className="text-5xl md:text-8xl font-serif text-white mb-6 leading-tight drop-shadow-sm tracking-tight"
            >
              {t('hero_title')}
            </motion.h1>
            
            <motion.p 
              variants={fadeInUp}
              className="text-white/90 text-lg md:text-xl font-light mb-10 max-w-lg mx-auto tracking-wide"
            >
              {t('hero_subtitle')}
            </motion.p>
            
            <motion.div variants={fadeInUp} className="flex flex-col md:flex-row gap-4 justify-center">
              <Link to="/catalog/luxury">
                <motion.button
                  whileHover={{ y: -3, backgroundColor: '#ffffff' }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-kth-white text-kth-black px-10 py-4 uppercase tracking-widest text-xs font-bold transition-all shadow-lg"
                >
                  {t('cta_luxury')}
                </motion.button>
              </Link>
              <Link to="/catalog/daily">
                <motion.button 
                  whileHover={{ y: -3, backgroundColor: '#ffffff', color: '#000000' }}
                  whileTap={{ scale: 0.98 }}
                  className="backdrop-blur-md bg-white/20 border border-white/50 text-white px-10 py-4 uppercase tracking-widest text-xs font-bold transition-all"
                >
                  {t('cta_daily')}
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 2. NEW IN (SLIDER) */}
      <section className="py-24 px-6 max-w-7xl mx-auto border-b border-gray-200">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
          className="flex justify-between items-end mb-12"
        >
          <h2 className="text-3xl font-serif">{t('section_new')}</h2>
          <Link to="/catalog/new" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:text-gray-600 transition">
            {t('section_view_all')}
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform"/>
          </Link>
        </motion.div>
        
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {newArrivals.length > 0 ? (
            newArrivals.map(product => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <p className="text-gray-400 italic col-span-4 text-center">Chargement des nouveautés...</p>
          )}
        </motion.div>
      </section>

      {/* 3. DUALITY SECTION - LUXURY VS DAILY */}
      <section className="grid md:grid-cols-2">
        {/* Luxury Side */}
        <Link to="/catalog/luxury" className="block relative h-[700px] group overflow-hidden">
          <motion.div className="w-full h-full relative overflow-hidden">
             <motion.img 
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.8, ease: EASE_LUXURY }}
              src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=1200" 
              alt="Luxury" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors duration-500 flex flex-col justify-end p-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8, ease: EASE_LUXURY }}
              >
                <span className="text-white text-xs font-bold uppercase tracking-[0.2em] mb-2 block">{t('section_auth_title')}</span>
                <h3 className="text-white text-4xl font-serif mb-6">{t('cta_luxury')}</h3>
                <p className="text-white/90 mb-8 max-w-sm font-light text-lg">
                  {t('section_auth_desc')}
                </p>
                <span className="text-white border-b border-white pb-1 w-max text-xs uppercase font-bold tracking-widest group-hover:border-transparent transition-all">
                  {t('cta_discover_luxury')}
                </span>
              </motion.div>
            </div>
          </motion.div>
        </Link>

        {/* Daily Side */}
        <Link to="/catalog/daily" className="block relative h-[700px] group overflow-hidden">
          <motion.div className="w-full h-full relative overflow-hidden">
            <motion.img 
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.8, ease: EASE_LUXURY }}
              src="https://images.unsplash.com/photo-1576995853123-5a2946b92ec9?auto=format&fit=crop&q=80&w=1200" 
              alt="Daily" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors duration-500 flex flex-col justify-end p-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8, ease: EASE_LUXURY }}
              >
                <span className="text-white text-xs font-bold uppercase tracking-[0.2em] mb-2 block">{t('section_daily_title')}</span>
                <h3 className="text-white text-4xl font-serif mb-6">{t('cta_daily')}</h3>
                <p className="text-white/90 mb-8 max-w-sm font-light text-lg">
                  {t('section_daily_desc')}
                </p>
                <span className="text-white border-b border-white pb-1 w-max text-xs uppercase font-bold tracking-widest group-hover:border-transparent transition-all">
                  {t('cta_shop_daily')}
                </span>
              </motion.div>
            </div>
          </motion.div>
        </Link>
      </section>

      {/* 4. ENGAGEMENTS (ICONS) - STAGGERED REVEAL */}
      <section className="py-32 bg-kth-sand/10">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center"
          >
            {[
              { icon: ShieldCheck, title: t('reassurance_auth'), text: t('reassurance_auth_text') },
              { icon: Star, title: t('reassurance_select'), text: t('reassurance_select_text') },
              { icon: Truck, title: t('reassurance_ship'), text: t('reassurance_ship_text') }
            ].map((item, index) => (
              <motion.div key={index} variants={fadeInUp} className="flex flex-col items-center">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-8 shadow-sm">
                  <item.icon className="w-8 h-8 text-kth-black" strokeWidth={1.5} />
                </div>
                <h4 className="font-serif text-2xl mb-4">{item.title}</h4>
                <p className="text-gray-600 text-sm leading-relaxed max-w-xs font-light">
                  {item.text}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 5. LOOKS SECTION (MARKETING) - SCROLL TEXT REVEAL */}
      <section className="py-32 max-w-5xl mx-auto px-6 text-center">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={fadeInUp}
        >
          <span className="text-xs font-bold uppercase tracking-widest text-kth-stone mb-6 block">Le style KTH</span>
          <h2 className="text-5xl md:text-7xl font-serif mb-10">Mix & Match</h2>
          <p className="text-gray-600 mb-12 max-w-2xl mx-auto text-lg leading-relaxed font-light">
            "Le vrai style ne dépend pas du prix total de la tenue. Il réside dans l'audace d'associer un sac Gucci intemporel avec un jean brut parfaitement coupé."
          </p>
          <Link to="/about">
            <motion.button 
              whileHover={{ y: -3, boxShadow: "0 10px 20px rgba(0,0,0,0.1)" }}
              whileTap={{ scale: 0.95 }}
              className="bg-kth-black text-white px-10 py-4 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition"
            >
              {t('nav_concept')}
            </motion.button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
};