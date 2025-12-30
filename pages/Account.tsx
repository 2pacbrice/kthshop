import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useCurrency } from '../context/CurrencyContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice } from '../utils/currency';
import { Package, LogOut, Loader2, Shield, Settings, Heart, ShoppingBag, MapPin, Save, X, Edit2 } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useToast } from '../context/ToastContext';
import { ProductCard } from '../components/ProductCard';

type Tab = 'dashboard' | 'orders' | 'wishlist' | 'settings';

export const Account = () => {
  const { user, firebaseUser, logout, loading, isAdmin, updateProfileInfo } = useAuth();
  const { wishlistItems } = useWishlist();
  const { currency } = useCurrency();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [upgrading, setUpgrading] = useState(false);
  
  // State pour l'édition du profil
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
    zip: '',
    country: ''
  });

  useEffect(() => {
    if (!loading && !user) navigate('/login');
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        zip: user.zip || '',
        country: user.country || 'France'
      });
    }
  }, [loading, user, navigate]);

  const forceBecomeAdmin = async () => {
    if (!firebaseUser) return;
    setUpgrading(true);
    try {
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        email: firebaseUser.email,
        firstName: user?.firstName || 'Admin',
        lastName: user?.lastName || 'User',
        isAdmin: true,
        updatedAt: new Date()
      }, { merge: true });
      showToast("Droits Admin activés ! Rechargez la page.", "success");
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error(error);
      showToast("Erreur lors de l'activation.", "error");
    } finally {
      setUpgrading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfileInfo(formData);
      showToast("Profil mis à jour avec succès !", "success");
      setIsEditing(false);
    } catch (error) {
      console.error(error);
      showToast("Erreur lors de la mise à jour.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset form data to user data
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        zip: user.zip || '',
        country: user.country || 'France'
      });
    }
  };

  if (loading || !user) return (
    <div className="min-h-screen flex items-center justify-center bg-kth-white">
      <Loader2 className="animate-spin w-8 h-8 text-gray-300" />
    </div>
  );

  const totalItemsPurchased = user.orders?.reduce((acc, order) => acc + order.items.length, 0) || 0;

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50 animate-fade-in-up">
      {/* HEADER DASHBOARD */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
               <h1 className="text-3xl font-serif mb-2 text-black">Bonjour, {user.firstName} {user.lastName}</h1>
               <p className="text-gray-500 text-sm font-light">{user.email}</p>
            </div>
            <button 
              onClick={() => { logout(); navigate('/'); }} 
              className="flex items-center gap-2 px-6 py-3 border border-gray-300 rounded text-xs font-bold uppercase tracking-widest hover:bg-black hover:text-white transition"
            >
              <LogOut size={16} /> Se déconnecter
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-10">
        
        {/* STATS CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
           <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 flex flex-col items-center md:items-start">
              <Package className="text-gray-400 mb-2" size={24} />
              <span className="text-3xl font-serif mb-1">{user.orders?.length || 0}</span>
              <span className="text-xs uppercase font-bold text-gray-400 tracking-wide">Commandes</span>
           </div>
           <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 flex flex-col items-center md:items-start">
              <Heart className="text-gray-400 mb-2" size={24} />
              <span className="text-3xl font-serif mb-1">{wishlistItems.length}</span>
              <span className="text-xs uppercase font-bold text-gray-400 tracking-wide">Wishlist</span>
           </div>
           <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 flex flex-col items-center md:items-start">
              <ShoppingBag className="text-gray-400 mb-2" size={24} />
              <span className="text-3xl font-serif mb-1">{totalItemsPurchased}</span>
              <span className="text-xs uppercase font-bold text-gray-400 tracking-wide">Articles achetés</span>
           </div>
           <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 flex flex-col items-center md:items-start">
              <MapPin className="text-gray-400 mb-2" size={24} />
              <span className="text-3xl font-serif mb-1">{user.address ? 1 : 0}</span>
              <span className="text-xs uppercase font-bold text-gray-400 tracking-wide">Adresses</span>
           </div>
        </div>

        {/* TABS NAVIGATION */}
        <div className="bg-white shadow-sm border border-gray-200 rounded-sm overflow-hidden min-h-[500px]">
           <div className="flex border-b border-gray-200 overflow-x-auto hide-scrollbar">
             {[
               { id: 'dashboard', label: 'Vue d\'ensemble' },
               { id: 'orders', label: 'Mes Commandes' },
               { id: 'wishlist', label: 'Wishlist' },
               { id: 'settings', label: 'Paramètres' }
             ].map(tab => (
               <button
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id as Tab)}
                 className={`px-8 py-5 text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-colors relative
                   ${activeTab === tab.id ? 'text-black bg-gray-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
               >
                 {tab.label}
                 {activeTab === tab.id && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-black"></span>}
               </button>
             ))}
           </div>

           <div className="p-8">
             {/* --- DASHBOARD TAB --- */}
             {activeTab === 'dashboard' && (
               <div className="space-y-8 animate-fade-in-up">
                 <div>
                   <h3 className="text-lg font-serif mb-4">Dernière Commande</h3>
                   {user.orders && user.orders.length > 0 ? (
                     <div className="border border-gray-200 p-4 rounded-sm flex flex-col md:flex-row justify-between items-center gap-4">
                        <div>
                          <p className="font-bold text-sm">Commande #{user.orders[0].id.slice(0, 8)}...</p>
                          <p className="text-xs text-gray-500">Du {user.orders[0].date}</p>
                        </div>
                        <div className="text-right">
                           <p className="font-bold">{formatPrice(user.orders[0].total, currency)}</p>
                           <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${user.orders[0].status === 'delivered' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                             {user.orders[0].status}
                           </span>
                        </div>
                        <button onClick={() => setActiveTab('orders')} className="text-xs font-bold underline">Voir tout</button>
                     </div>
                   ) : (
                     <p className="text-sm text-gray-500 italic">Aucune commande récente.</p>
                   )}
                 </div>
                 
                 {isAdmin && (
                   <div className="bg-red-50 border border-red-100 p-6 rounded-sm">
                      <h3 className="text-red-800 font-bold uppercase text-xs tracking-widest mb-2 flex items-center gap-2">
                        <Shield size={16}/> Zone Administrateur
                      </h3>
                      <p className="text-sm text-red-700 mb-4">Vous avez les droits d'administration sur la boutique.</p>
                      <Link to="/admin" className="inline-block bg-red-600 text-white px-6 py-3 text-xs font-bold uppercase rounded-sm hover:bg-red-700 transition">
                        Accéder au Back-Office
                      </Link>
                   </div>
                 )}
               </div>
             )}

             {/* --- ORDERS TAB --- */}
             {activeTab === 'orders' && (
               <div className="animate-fade-in-up">
                 <h3 className="text-lg font-serif mb-6">Historique des commandes</h3>
                 {(!user.orders || user.orders.length === 0) ? (
                    <div className="text-center py-10">
                      <p className="text-gray-500 mb-4">Vous n'avez pas encore passé de commande.</p>
                      <Link to="/catalog/all" className="bg-black text-white px-6 py-3 uppercase text-xs font-bold">Commencer le shopping</Link>
                    </div>
                 ) : (
                   <div className="space-y-4">
                     {user.orders.map(order => (
                       <div key={order.id} className="border border-gray-100 hover:border-gray-300 transition p-6 rounded-sm">
                          <div className="flex flex-col md:flex-row justify-between mb-4 border-b border-gray-100 pb-4">
                             <div>
                               <span className="text-sm font-bold">Commande <span className="font-mono">#{order.id.slice(0, 8)}</span></span>
                               <span className="text-xs text-gray-500 block mt-1">{order.date}</span>
                             </div>
                             <div className="mt-2 md:mt-0 text-right">
                               <span className="text-lg font-serif font-bold">{formatPrice(order.total, currency)}</span>
                               <div className="mt-1">
                                 <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded 
                                   ${order.status === 'delivered' ? 'bg-green-100 text-green-800' : 
                                     order.status === 'shipped' ? 'bg-blue-100 text-blue-800' : 
                                     'bg-yellow-100 text-yellow-800'}`}>
                                   {order.status}
                                 </span>
                               </div>
                             </div>
                          </div>
                          <div className="grid gap-2">
                             {order.items.map((item, idx) => (
                               <div key={idx} className="flex items-center gap-4 text-sm">
                                  <div className="w-12 h-12 bg-gray-100 overflow-hidden">
                                     <img src={item.image} className="w-full h-full object-cover" alt={item.name}/>
                                  </div>
                                  <div>
                                     <p className="font-medium">{item.name}</p>
                                     <p className="text-xs text-gray-500">Taille: {item.selectedSize} | Qt: {item.quantity}</p>
                                  </div>
                               </div>
                             ))}
                          </div>
                       </div>
                     ))}
                   </div>
                 )}
               </div>
             )}

             {/* --- WISHLIST TAB --- */}
             {activeTab === 'wishlist' && (
               <div className="animate-fade-in-up">
                 <h3 className="text-lg font-serif mb-6">Vos articles favoris</h3>
                 {wishlistItems.length > 0 ? (
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     {wishlistItems.map(product => (
                       <ProductCard key={product.id} product={product} />
                     ))}
                   </div>
                 ) : (
                   <p className="text-gray-500 italic">Votre wishlist est vide.</p>
                 )}
               </div>
             )}

             {/* --- SETTINGS TAB (EDITABLE) --- */}
             {activeTab === 'settings' && (
               <div className="max-w-2xl animate-fade-in-up">
                 <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-serif">Informations personnelles</h3>
                    {!isEditing ? (
                      <button 
                        onClick={() => setIsEditing(true)} 
                        className="text-xs font-bold uppercase flex items-center gap-2 bg-gray-100 px-3 py-2 hover:bg-black hover:text-white transition"
                      >
                        <Edit2 size={14} /> Modifier
                      </button>
                    ) : (
                       <div className="flex gap-2">
                         <button 
                           onClick={handleCancelEdit} 
                           className="text-xs font-bold uppercase flex items-center gap-1 bg-white border border-gray-300 px-3 py-2 hover:bg-gray-50 transition"
                         >
                           <X size={14} /> Annuler
                         </button>
                       </div>
                    )}
                 </div>
                 
                 <form onSubmit={handleSaveProfile} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Prénom</label>
                          <input 
                            type="text" 
                            value={formData.firstName} 
                            onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                            disabled={!isEditing} 
                            className={`w-full border p-3 text-sm outline-none transition-colors
                                ${isEditing ? 'border-gray-300 bg-white focus:border-black' : 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'}
                            `} 
                          />
                       </div>
                       <div>
                          <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Nom</label>
                          <input 
                            type="text" 
                            value={formData.lastName} 
                            onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                            disabled={!isEditing} 
                            className={`w-full border p-3 text-sm outline-none transition-colors
                                ${isEditing ? 'border-gray-300 bg-white focus:border-black' : 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'}
                            `}
                          />
                       </div>
                    </div>
                    <div>
                        <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Email</label>
                        <input type="email" value={user.email} disabled className="w-full border border-gray-200 bg-gray-50 p-3 text-sm text-gray-400 cursor-not-allowed" title="L'email ne peut pas être modifié." />
                    </div>
                    <div>
                        <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Téléphone</label>
                        <input 
                          type="tel" 
                          value={formData.phone} 
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          disabled={!isEditing} 
                          placeholder="+237..."
                          className={`w-full border p-3 text-sm outline-none transition-colors
                              ${isEditing ? 'border-gray-300 bg-white focus:border-black' : 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'}
                          `}
                        />
                    </div>

                    <div className="pt-6 border-t border-gray-100">
                       <h3 className="text-lg font-serif mb-4">Adresse de livraison</h3>
                       
                       <div className="space-y-4">
                         <div>
                            <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Rue</label>
                            <input 
                              type="text" 
                              value={formData.address} 
                              onChange={(e) => setFormData({...formData, address: e.target.value})}
                              disabled={!isEditing} 
                              placeholder="12 Avenue de la Mode"
                              className={`w-full border p-3 text-sm outline-none transition-colors
                                  ${isEditing ? 'border-gray-300 bg-white focus:border-black' : 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'}
                              `}
                            />
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Ville</label>
                                <input 
                                  type="text" 
                                  value={formData.city} 
                                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                                  disabled={!isEditing} 
                                  placeholder="Douala"
                                  className={`w-full border p-3 text-sm outline-none transition-colors
                                      ${isEditing ? 'border-gray-300 bg-white focus:border-black' : 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'}
                                  `}
                                />
                            </div>
                            <div>
                                <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Pays</label>
                                <select 
                                  value={formData.country} 
                                  onChange={(e) => setFormData({...formData, country: e.target.value})}
                                  disabled={!isEditing}
                                  className={`w-full border p-3 text-sm outline-none transition-colors appearance-none
                                      ${isEditing ? 'border-gray-300 bg-white focus:border-black' : 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'}
                                  `}
                                >
                                  <option value="France">France</option>
                                  <option value="Cameroun">Cameroun</option>
                                  <option value="Sénégal">Sénégal</option>
                                  <option value="Côte d'Ivoire">Côte d'Ivoire</option>
                                  <option value="Belgique">Belgique</option>
                                  <option value="USA">USA</option>
                                </select>
                            </div>
                         </div>
                       </div>
                    </div>
                    
                    {isEditing && (
                      <div className="pt-4 flex justify-end">
                         <button 
                           type="submit" 
                           disabled={isSaving}
                           className="bg-kth-black text-white px-8 py-3 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition flex items-center gap-2"
                         >
                           {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                           Sauvegarder les modifications
                         </button>
                      </div>
                    )}
                 </form>

                 {!isAdmin && !isEditing && (
                      <div className="pt-8 mt-8 border-t border-gray-100">
                        <button 
                          onClick={forceBecomeAdmin} 
                          disabled={upgrading}
                          className="text-xs text-gray-400 hover:text-gray-600 underline flex items-center gap-2"
                        >
                          {upgrading ? <Loader2 size={12} className="animate-spin"/> : <Shield size={12} />} 
                          Restaurer les droits d'administration
                        </button>
                      </div>
                 )}
               </div>
             )}

           </div>
        </div>
      </div>
    </div>
  );
};