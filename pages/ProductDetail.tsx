import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/currency';
import { 
  Star, Heart, ShoppingBag, Truck, Clock, Store, 
  Info, List, Sparkles, Lightbulb, ChevronRight, Share2, ShieldCheck
} from 'lucide-react';
import { SizeGuideModal } from '../components/SizeGuideModal';
import { db } from '../services/firebase';
import { collection, query, where, getDocs, addDoc, Timestamp } from 'firebase/firestore';
import { Review } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

export const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, loading } = useProducts();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();
  const { currency } = useCurrency();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'ingredients' | 'reviews' | 'howto'>('howto');
  
  // Gallery State
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Reviews State
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '', name: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const product = products.find(p => p.id === id);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (id) fetchReviews(id);
  }, [id]);

  const fetchReviews = async (productId: string) => {
    try {
      const q = query(collection(db, 'reviews'), where('productId', '==', productId));
      const querySnapshot = await getDocs(q);
      const fetchedReviews = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Review[];
      fetchedReviews.sort((a, b) => (b.date?.seconds || 0) - (a.date?.seconds || 0));
      setReviews(fetchedReviews);
    } catch (error: any) {
       console.error("Erreur chargement avis", error);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    const userName = user ? user.firstName : newReview.name;
    if (!userName && !user) { showToast("Veuillez indiquer votre nom.", "error"); return; }
    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        productId: product.id,
        userName: userName,
        rating: newReview.rating,
        comment: newReview.comment,
        date: Timestamp.now(),
        verified: false
      });
      setNewReview({ rating: 5, comment: '', name: '' });
      await fetchReviews(product.id);
      showToast("Merci pour votre avis !", "success");
    } catch (error) { showToast("Erreur lors de l'envoi.", "error"); } finally { setSubmittingReview(false); }
  };

  if (loading || !product) return null;

  const isLuxury = product.category === 'luxury';
  const description = (language === 'en' && product.description_en) ? product.description_en : product.description;
  const isLiked = isInWishlist(product.id);
  const images = product.images && product.images.length > 0 ? product.images : [product.image];
  const averageRating = reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : "4.8";

  const handleAddToCart = () => {
    if (!selectedSize && product.sizes.length > 0) { showToast(t('p_select_size'), 'error'); return; }
    addToCart(product, selectedSize || 'Unique');
    showToast(`${product.name} ${t('toast_added_cart')}`);
  };

  const toggleWishlist = () => {
    if (isLiked) { removeFromWishlist(product.id); showToast(t('toast_removed_wishlist'), 'info'); } 
    else { addToWishlist(product); showToast(t('toast_added_wishlist')); }
  };

  return (
    <div className="pt-28 pb-24 min-h-screen bg-white text-neutral-900">
      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />

      {/* 1. MAIN HERO SECTION */}
      <div className="max-w-7xl mx-auto px-6 mb-16 animate-fade-in-up">
        <div className="grid lg:grid-cols-12 gap-12">
          
          {/* LEFT: GALLERY */}
          <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
            {/* Thumbnails */}
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible hide-scrollbar">
               {images.map((img, idx) => (
                 <button 
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`w-16 h-16 flex-shrink-0 rounded border overflow-hidden transition-all duration-300 ${currentImageIndex === idx ? 'border-black ring-1 ring-black opacity-100' : 'border-gray-200 opacity-60 hover:opacity-100'}`}
                 >
                   <img src={img} className="w-full h-full object-cover" alt="" />
                 </button>
               ))}
            </div>

            {/* Main Image */}
            <div className="flex-1 aspect-[3/4] md:aspect-[4/3] rounded-xl overflow-hidden bg-gray-50 relative group">
               <motion.img 
                key={currentImageIndex}
                initial={{ opacity: 0.8 }}
                animate={{ opacity: 1 }}
                src={images[currentImageIndex]} 
                className="w-full h-full object-cover mix-blend-multiply cursor-zoom-in"
                alt={product.name}
               />
               <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full text-xs font-medium shadow-sm flex items-center gap-2">
                 {isLuxury ? <ShieldCheck size={14} className="text-black"/> : null}
                 {product.name}
               </div>
               {isLuxury && (
                 <div className="absolute top-4 left-4 bg-black text-white px-3 py-1 text-[10px] uppercase font-bold tracking-widest rounded-sm">
                   Authentifié
                 </div>
               )}
            </div>
          </div>

          {/* RIGHT: PRODUCT INFO */}
          <div className="lg:col-span-5 space-y-8">
             <div>
                <div className="flex items-center justify-between mb-2">
                   <span className="text-xs font-bold tracking-wider text-neutral-900 uppercase border-b border-gray-300 pb-0.5">{product.brand}</span>
                   <span className="text-lg font-serif font-medium">{formatPrice(product.price, currency)}</span>
                </div>
                <h1 className="text-3xl font-serif font-medium tracking-tight text-neutral-900 leading-tight mb-2">{product.name}</h1>
                
                <div className="flex items-center gap-1 mt-2 cursor-pointer" onClick={() => { setActiveTab('reviews'); document.getElementById('tabs-section')?.scrollIntoView({ behavior: 'smooth' }); }}>
                   <div className="flex text-black">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} className={i < Math.round(parseFloat(averageRating)) ? "fill-current" : "text-gray-300 fill-gray-100"} />
                      ))}
                   </div>
                   <span className="text-xs text-neutral-500 ml-2 font-medium">{averageRating} ({reviews.length > 0 ? reviews.length : 'Nouveauté'})</span>
                </div>
             </div>

             {/* Description Snippet */}
             <p className="text-sm text-gray-600 leading-relaxed font-light">
               {description.length > 150 ? description.substring(0, 150) + "..." : description}
             </p>

             {/* Size Selector (Adapted from Color Selector) */}
             <div className="space-y-3">
               <div className="flex justify-between items-center">
                 <span className="text-xs font-bold text-neutral-900 uppercase">Taille: <span className="text-neutral-500 font-normal normal-case">{selectedSize || 'Sélectionner'}</span></span>
                 <button onClick={() => setIsSizeGuideOpen(true)} className="text-xs text-neutral-500 underline hover:text-black">Guide des tailles</button>
               </div>
               <div className="flex flex-wrap gap-2">
                 {product.sizes.map(size => (
                   <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`h-10 min-w-[3rem] px-3 rounded-lg border text-sm font-medium transition-all duration-200
                      ${selectedSize === size 
                        ? 'bg-neutral-900 text-white border-neutral-900 shadow-md transform scale-105' 
                        : 'bg-white text-neutral-900 border-gray-200 hover:border-neutral-900'
                      }`}
                   >
                     {size}
                   </button>
                 ))}
               </div>
             </div>

             {/* Actions */}
             <div className="flex gap-3 pt-4">
                <button 
                  onClick={handleAddToCart}
                  className="flex-1 bg-neutral-900 text-white font-bold uppercase text-xs tracking-widest rounded-full h-12 hover:bg-neutral-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  {t('p_add_cart')}
                </button>
                <button 
                  onClick={toggleWishlist}
                  className={`w-12 h-12 border rounded-full flex items-center justify-center transition-all ${isLiked ? 'border-red-200 bg-red-50 text-red-500' : 'border-gray-200 hover:border-black text-gray-600'}`}
                >
                  <Heart size={20} className={isLiked ? "fill-current" : ""} />
                </button>
             </div>

             {/* Reassurance Micro */}
             <div className="flex items-center justify-center gap-6 text-[10px] uppercase font-bold text-gray-400 pt-2">
                <span className="flex items-center gap-1"><Truck size={12}/> Livraison 48h</span>
                <span className="flex items-center gap-1"><ShieldCheck size={12}/> Sécurisé</span>
             </div>
          </div>
        </div>
      </div>

      {/* 2. BANNER & DELIVERY SECTION (New) */}
      <div className="max-w-7xl mx-auto px-6 mb-16 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
         <div className="grid lg:grid-cols-3 gap-6">
            
            {/* Feature Banner */}
            <div className="lg:col-span-2 relative h-64 rounded-2xl overflow-hidden bg-[#EACDA3]">
               {/* Background Texture */}
               <div className="absolute inset-0 opacity-40 mix-blend-multiply bg-[url('https://images.unsplash.com/photo-1618331835717-801e976710b2?auto=format&fit=crop&q=80&w=1000')] bg-cover bg-center"></div>
               <div className="absolute inset-0 bg-gradient-to-r from-[#D8CFC4] via-[#D8CFC4]/80 to-transparent"></div>
               
               <div className="relative h-full flex flex-col justify-center px-12 z-10">
                  <span className="text-xs font-bold text-neutral-600 mb-2 uppercase tracking-widest">{isLuxury ? "Héritage" : "Essentiel"}</span>
                  <h2 className="text-4xl font-serif text-neutral-900 mb-2">{isLuxury ? "Intemporel" : "Versatile"}</h2>
                  <p className="text-neutral-700 font-light max-w-sm">
                    {isLuxury ? "Une pièce qui traverse les époques sans prendre une ride." : "La pièce maîtresse de votre garde-robe quotidienne."}
                  </p>
                  
                  <div className="absolute right-12 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full border border-neutral-900/10 flex items-center justify-center bg-white/30 backdrop-blur-sm">
                     {isLuxury ? <Sparkles className="text-neutral-800" /> : <Clock className="text-neutral-800" />}
                  </div>
               </div>
            </div>

            {/* Delivery Info */}
            <div className="border border-neutral-100 rounded-2xl p-8 flex flex-col justify-center bg-white shadow-[0_2px_20px_-10px_rgba(0,0,0,0.05)]">
               <div className="space-y-6">
                  {/* Standard Delivery */}
                  <div className="flex items-start gap-4">
                     <Truck className="w-5 h-5 text-green-700 mt-0.5" />
                     <div className="flex-1">
                        <div className="flex justify-between items-start">
                           <span className="text-sm font-bold text-neutral-900">Livraison Standard</span>
                           <span className="text-sm text-neutral-900">2-4 jours</span>
                        </div>
                        <p className="text-xs text-neutral-500 mt-0.5 font-light">Gratuite dès 150€</p>
                     </div>
                  </div>

                  <div className="h-px bg-neutral-100 w-full"></div>

                  {/* Pickup / Express */}
                  <div className="flex items-start gap-4">
                     <Store className="w-5 h-5 text-blue-700 mt-0.5" />
                     <div className="flex-1">
                        <div className="flex justify-between items-start">
                           <span className="text-sm font-bold text-neutral-900">Click & Collect</span>
                           <span className="text-sm text-neutral-900">Aujourd'hui</span>
                        </div>
                        <p className="text-xs text-neutral-500 mt-0.5 font-light">Disponible au HQ Paris</p>
                     </div>
                  </div>

                  <a href="/faq" className="block text-xs font-bold uppercase tracking-wider text-black hover:underline mt-2">
                    Voir les zones de livraison
                  </a>
               </div>
            </div>
         </div>
      </div>

      {/* 3. STICKY TABS NAVIGATION */}
      <div id="tabs-section" className="sticky top-20 z-40 bg-white/95 backdrop-blur border-b border-neutral-100 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
         <div className="max-w-4xl mx-auto px-6">
            <div className="flex items-center gap-2 py-4 overflow-x-auto hide-scrollbar">
               {[
                 { id: 'howto', label: 'Conseils Style', icon: Sparkles },
                 { id: 'details', label: 'Détails', icon: Info },
                 { id: 'ingredients', label: 'Matières', icon: List },
                 { id: 'reviews', label: `Avis (${reviews.length})`, icon: Star }
               ].map((tab) => (
                 <button
                   key={tab.id}
                   onClick={() => setActiveTab(tab.id as any)}
                   className={`flex items-center gap-2 text-sm px-5 py-2.5 rounded-full transition-all whitespace-nowrap
                     ${activeTab === tab.id 
                       ? 'bg-black text-white font-medium shadow-md' 
                       : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
                     }`}
                 >
                   <tab.icon size={16} />
                   {tab.label}
                 </button>
               ))}
            </div>
         </div>
      </div>

      {/* 4. TAB CONTENT AREA */}
      <div className="max-w-3xl mx-auto px-6 py-12 animate-fade-in-up min-h-[400px]" style={{ animationDelay: '300ms' }}>
         
         {/* -- TAB: HOW TO (STYLE) -- */}
         {activeTab === 'howto' && (
           <div>
              <h2 className="text-2xl font-serif text-neutral-900 mb-10">Comment porter cette pièce ?</h2>
              <div className="space-y-10 relative">
                 <div className="absolute left-3 top-4 bottom-4 w-px bg-neutral-100 -z-10"></div>
                 
                 <div className="flex gap-6">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center mt-0.5">1</div>
                    <div>
                       <h3 className="text-sm font-bold text-neutral-900 mb-2 uppercase tracking-wide">L'Accord Parfait</h3>
                       <p className="text-[15px] leading-relaxed text-neutral-600 font-light">
                          {isLuxury 
                            ? "Associez ce sac avec un jean brut droit et un t-shirt blanc pour casser le côté trop précieux."
                            : "Portez cette pièce avec des accessoires dorés pour élever le niveau de sophistication."}
                       </p>
                    </div>
                 </div>

                 <div className="flex gap-6">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center mt-0.5">2</div>
                    <div>
                       <h3 className="text-sm font-bold text-neutral-900 mb-2 uppercase tracking-wide">Le Détail qui tue</h3>
                       <p className="text-[15px] leading-relaxed text-neutral-600 font-light">
                          {isLuxury
                             ? "Laissez la bandoulière légèrement lâche pour une allure nonchalante."
                             : "Roulottez légèrement les manches ou le bas pour structurer la silhouette."}
                       </p>
                    </div>
                 </div>

                 <div className="flex gap-6">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center mt-0.5">3</div>
                    <div>
                       <h3 className="text-sm font-bold text-neutral-900 mb-2 uppercase tracking-wide">Mix & Match KTH</h3>
                       <p className="text-[15px] leading-relaxed text-neutral-600 font-light">
                          Osez mélanger le neuf et le vintage. C'est la signature de notre maison.
                       </p>
                    </div>
                 </div>
              </div>

              <div className="mt-12 bg-gray-50 rounded-xl p-8 border border-gray-100">
                 <h3 className="text-sm font-bold text-neutral-900 mb-4 uppercase tracking-widest">L'Avis de l'Expert</h3>
                 <ul className="space-y-3">
                    <li className="flex gap-3 items-start">
                       <Lightbulb size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
                       <span className="text-sm text-neutral-600 font-light">
                         Investissement sûr : la cote de cette marque a augmenté de 15% l'an dernier.
                       </span>
                    </li>
                    <li className="flex gap-3 items-start">
                       <Lightbulb size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
                       <span className="text-sm text-neutral-600 font-light">
                         Entretien : Nettoyage à sec recommandé pour préserver l'éclat d'origine.
                       </span>
                    </li>
                 </ul>
              </div>
           </div>
         )}

         {/* -- TAB: DETAILS -- */}
         {activeTab === 'details' && (
           <div className="prose prose-sm max-w-none font-light text-gray-600">
              <h2 className="text-2xl font-serif text-neutral-900 mb-6">Description Détaillée</h2>
              <p className="leading-loose mb-6">{description}</p>
              {isLuxury && (
                <div className="bg-black text-white p-6 rounded-lg my-6">
                  <h4 className="text-white font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                    <ShieldCheck /> Authenticité Garantie
                  </h4>
                  <p className="text-gray-300 text-xs">
                    Ce produit a été inspecté par nos experts. Il est livré avec un certificat d'authenticité numérique KTHshop vérifiable via QR Code.
                  </p>
                </div>
              )}
           </div>
         )}

         {/* -- TAB: MATERIALS (INGREDIENTS) -- */}
         {activeTab === 'ingredients' && (
            <div>
               <h2 className="text-2xl font-serif text-neutral-900 mb-6">Composition & Entretien</h2>
               <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-bold text-sm uppercase tracking-wide mb-3">Matière Principale</h4>
                    <p className="text-sm text-gray-600 font-light">Cuir véritable / Coton Premium (selon modèle)</p>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm uppercase tracking-wide mb-3">Doublure</h4>
                    <p className="text-sm text-gray-600 font-light">Microfibre effet daim ou Satin</p>
                  </div>
                  <div>
                     <h4 className="font-bold text-sm uppercase tracking-wide mb-3">Origine</h4>
                     <p className="text-sm text-gray-600 font-light">Fabriqué en Italie / France / Portugal</p>
                  </div>
               </div>
            </div>
         )}

         {/* -- TAB: REVIEWS -- */}
         {activeTab === 'reviews' && (
            <div>
               <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-serif text-neutral-900">Avis Clients</h2>
                  <button 
                    onClick={() => document.getElementById('review-form')?.classList.toggle('hidden')}
                    className="text-xs font-bold uppercase underline"
                  >
                    Écrire un avis
                  </button>
               </div>

               {/* Review Form */}
               <form id="review-form" onSubmit={handleSubmitReview} className="hidden mb-12 bg-gray-50 p-6 rounded-xl border border-gray-200">
                  <h4 className="font-bold mb-4">Partagez votre expérience</h4>
                  <div className="space-y-4">
                     {!user && <input type="text" placeholder="Votre Nom" className="w-full p-3 border rounded text-sm" value={newReview.name} onChange={e => setNewReview({...newReview, name: e.target.value})} required />}
                     <div className="flex gap-2">
                        {[1,2,3,4,5].map(s => (
                           <button type="button" key={s} onClick={() => setNewReview({...newReview, rating: s})} className={`text-xl ${s <= newReview.rating ? 'text-yellow-500' : 'text-gray-300'}`}>★</button>
                        ))}
                     </div>
                     <textarea placeholder="Votre avis..." rows={3} className="w-full p-3 border rounded text-sm" value={newReview.comment} onChange={e => setNewReview({...newReview, comment: e.target.value})} required />
                     <button type="submit" disabled={submittingReview} className="bg-black text-white px-6 py-2 rounded text-sm font-bold uppercase">{submittingReview ? '...' : 'Publier'}</button>
                  </div>
               </form>

               {/* Reviews List */}
               <div className="space-y-8">
                  {reviews.length === 0 ? <p className="text-gray-500 italic">Soyez le premier à donner votre avis.</p> : reviews.map(review => (
                     <div key={review.id} className="border-b border-gray-100 pb-8 last:border-0">
                        <div className="flex items-center gap-3 mb-2">
                           <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">{review.userName.charAt(0)}</div>
                           <div>
                              <p className="text-sm font-bold">{review.userName}</p>
                              <div className="flex text-yellow-500 text-[10px]">
                                 {[...Array(5)].map((_, i) => <Star key={i} size={10} className={i < review.rating ? "fill-current" : "text-gray-200"} />)}
                              </div>
                           </div>
                           <span className="text-xs text-gray-400 ml-auto">{review.date?.toDate ? review.date.toDate().toLocaleDateString() : ''}</span>
                        </div>
                        <p className="text-sm text-gray-600 font-light leading-relaxed">"{review.comment}"</p>
                     </div>
                  ))}
               </div>
            </div>
         )}

      </div>

    </div>
  );
};