import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { useNavigate } from 'react-router-dom';
import { db } from '../services/firebase';
import { collection, query, getDocs, updateDoc, doc, deleteDoc, setDoc } from 'firebase/firestore';
import { Package, TrendingUp, ShieldAlert, Loader2, Plus, Trash2, Database, AlertCircle, MessageSquare, Users, Mail, Wrench } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { formatPrice } from '../utils/currency';
import { Category, Product, Review, Subscriber, ContactMessage } from '../types';

interface AdminOrder {
  id: string;
  customerEmail: string;
  total: number;
  status: string;
  createdAt: any;
  items: any[];
}

type Tab = 'orders' | 'products' | 'messages' | 'subscribers' | 'reviews';

export const Admin = () => {
  const { isAdmin, user: authUser, firebaseUser, loading: authLoading } = useAuth();
  const { products, deleteProduct, addProduct, seedDatabase, loading: productsLoading } = useProducts();
  const navigate = useNavigate();
  const { currency } = useCurrency();
  
  const [activeTab, setActiveTab] = useState<Tab>('orders');
  
  // Data States
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  
  const [loadingData, setLoadingData] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [repairing, setRepairing] = useState(false);
  
  // Product Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '', brand: '', price: 0, category: 'daily', image: '', description: '', sizes: ['S', 'M', 'L']
  });

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/account');
    }
  }, [authLoading, isAdmin, navigate]);

  useEffect(() => {
    if (isAdmin) {
      fetchData(activeTab);
    }
  }, [isAdmin, activeTab]);

  const fetchData = async (tab: Tab) => {
    setLoadingData(true);
    setPermissionError(false);
    try {
      let q;
      let data;
      
      switch (tab) {
        case 'orders':
          q = query(collection(db, 'orders'));
          const ordersSnap = await getDocs(q);
          data = ordersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as AdminOrder[];
          data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
          setOrders(data);
          break;
          
        case 'messages':
          q = query(collection(db, 'messages'));
          const msgSnap = await getDocs(q);
          data = msgSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ContactMessage[];
          data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
          setMessages(data);
          break;

        case 'subscribers':
          q = query(collection(db, 'subscribers'));
          const subSnap = await getDocs(q);
          data = subSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Subscriber[];
          data.sort((a, b) => (b.subscribedAt?.seconds || 0) - (a.subscribedAt?.seconds || 0));
          setSubscribers(data);
          break;

        case 'reviews':
          q = query(collection(db, 'reviews'));
          const revSnap = await getDocs(q);
          data = revSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Review[];
          data.sort((a, b) => (b.date?.seconds || 0) - (a.date?.seconds || 0));
          setReviews(data);
          break;
      }

    } catch (error: any) {
      // Suppress console error for expected permission issues
      if (error.code === 'permission-denied' || error.message?.includes('Missing or insufficient permissions')) {
        setPermissionError(true);
      } else {
        console.error("Fetch error:", error);
      }
    } finally {
      setLoadingData(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (error) { console.error(error); }
  };

  const deleteReview = async (id: string) => {
    if (window.confirm("Supprimer cet avis ?")) {
      await deleteDoc(doc(db, 'reviews', id));
      setReviews(prev => prev.filter(r => r.id !== id));
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;
    await addProduct(newProduct as Omit<Product, 'id'>);
    setShowAddForm(false);
    setNewProduct({ name: '', brand: '', price: 0, category: 'daily', image: '', description: '', sizes: ['S', 'M', 'L'] });
  };

  const repairAdminRights = async () => {
    if (!firebaseUser) return;
    setRepairing(true);
    try {
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        email: firebaseUser.email,
        firstName: authUser?.firstName || 'Admin',
        lastName: authUser?.lastName || 'User',
        isAdmin: true,
        updatedAt: new Date()
      }, { merge: true });
      
      alert("Droits réparés avec succès ! La page va se recharger.");
      window.location.reload();
    } catch (error: any) {
      // If the error is permission-denied, it means the rule for 'users' write is blocking it.
      // However, usually logging it is fine, but we'll make it cleaner.
      console.error("Repair error:", error);
      alert("Erreur lors de la réparation : " + (error.message || "Permissions insuffisantes."));
    } finally {
      setRepairing(false);
    }
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-gray-400" /></div>;
  if (!isAdmin) return null;

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-100 animate-fade-in-up">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-serif">KTH Back-Office</h1>
          <div className="bg-red-100 text-red-800 px-3 py-1 rounded text-xs font-bold uppercase flex items-center gap-2">
            <ShieldAlert size={14} /> Mode Admin
          </div>
        </div>

        {/* TAB NAVIGATION */}
        <div className="flex gap-1 mb-8 border-b border-gray-200 overflow-x-auto">
          {[
            { id: 'orders', label: 'Commandes', icon: Package },
            { id: 'products', label: 'Produits', icon: Database },
            { id: 'messages', label: 'Messages', icon: Mail },
            { id: 'subscribers', label: 'Newsletter', icon: Users },
            { id: 'reviews', label: 'Avis', icon: MessageSquare }
          ].map(tab => (
             <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`pb-3 px-4 text-xs font-bold uppercase tracking-wide transition-colors flex items-center gap-2 min-w-max 
                ${activeTab === tab.id ? 'border-b-2 border-black text-black' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <tab.icon size={14} /> {tab.label}
            </button>
          ))}
        </div>

        {permissionError && (
          <div className="p-6 bg-white border-l-4 border-red-500 mb-6 shadow-sm">
             <div className="flex items-center gap-2 text-red-600 font-bold mb-2">
               <AlertCircle size={20} /> Accès Limité
             </div>
             <p className="text-sm text-gray-600 mb-4">
               Firestore refuse l'accès aux données. Cela signifie que votre compte utilisateur n'a pas le flag "isAdmin" activé dans la base de données.
             </p>
             <button 
               onClick={repairAdminRights} 
               disabled={repairing}
               className="bg-red-600 text-white px-4 py-2 text-xs font-bold uppercase hover:bg-red-700 transition flex items-center gap-2"
             >
               {repairing ? <Loader2 size={14} className="animate-spin" /> : <Wrench size={14} />}
               Forcer les droits Admin & Réessayer
             </button>
          </div>
        )}

        {/* CONTENT AREA */}
        <div className="bg-white shadow-sm rounded-sm min-h-[400px]">
          
          {loadingData && activeTab !== 'products' && (
            <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-gray-300" /></div>
          )}

          {!loadingData && activeTab === 'orders' && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                  <tr>
                    <th className="px-6 py-3">ID</th>
                    <th className="px-6 py-3">Client</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Total</th>
                    <th className="px-6 py-3">Statut</th>
                    <th className="px-6 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-xs">{order.id.slice(0, 8)}...</td>
                      <td className="px-6 py-4">{order.customerEmail}</td>
                      <td className="px-6 py-4">{order.createdAt?.toDate ? order.createdAt.toDate().toLocaleDateString() : 'N/A'}</td>
                      <td className="px-6 py-4 font-bold">{formatPrice(order.total, currency)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${order.status === 'delivered' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{order.status}</span>
                      </td>
                      <td className="px-6 py-4">
                        <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)} className="border border-gray-300 rounded px-2 py-1 text-xs outline-none">
                          <option value="processing">En cours</option>
                          <option value="shipped">Expédié</option>
                          <option value="delivered">Livré</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loadingData && activeTab === 'messages' && (
            <div className="p-6">
              <h3 className="font-serif text-lg mb-6">Messages du CRM ({messages.length})</h3>
              <div className="space-y-4">
                {messages.length === 0 ? <p className="text-gray-400 italic">Aucun message.</p> : messages.map(msg => (
                  <div key={msg.id} className="border border-gray-100 p-4 hover:bg-gray-50">
                    <div className="flex justify-between mb-2">
                      <span className="font-bold">{msg.name} <span className="font-normal text-gray-500 text-sm">&lt;{msg.email}&gt;</span></span>
                      <span className="text-xs text-gray-400">{msg.createdAt?.toDate().toLocaleDateString()}</span>
                    </div>
                    <p className="font-bold text-sm mb-1">{msg.subject}</p>
                    <p className="text-gray-600 text-sm">{msg.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loadingData && activeTab === 'subscribers' && (
            <div className="p-6">
               <h3 className="font-serif text-lg mb-6">Abonnés Newsletter ({subscribers.length})</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                 {subscribers.map(sub => (
                   <div key={sub.id} className="p-3 border border-gray-100 flex items-center gap-2">
                     <Mail size={16} className="text-gray-400" />
                     <span className="text-sm">{sub.email}</span>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {!loadingData && activeTab === 'reviews' && (
            <div className="p-6">
              <h3 className="font-serif text-lg mb-6">Modération Avis ({reviews.length})</h3>
              <div className="space-y-4">
                {reviews.map(review => (
                  <div key={review.id} className="border border-gray-100 p-4 flex justify-between items-start hover:bg-gray-50">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-sm">{review.userName}</span>
                        <span className="text-yellow-500 text-xs font-bold">{review.rating}/5</span>
                      </div>
                      <p className="text-gray-600 text-sm italic">"{review.comment}"</p>
                      <p className="text-xs text-gray-400 mt-1">Produit ID: {review.productId}</p>
                    </div>
                    <button onClick={() => deleteReview(review.id)} className="text-red-500 hover:bg-red-50 p-2 rounded">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="p-6">
               <div className="flex justify-between mb-6">
                 <h3 className="font-serif text-lg">Catalogue ({products.length})</h3>
                 <div className="flex gap-2">
                    <button onClick={seedDatabase} className="text-xs bg-yellow-100 text-yellow-800 px-3 py-2 rounded">Seed DB</button>
                    <button onClick={() => setShowAddForm(!showAddForm)} className="bg-black text-white px-3 py-2 text-xs font-bold uppercase flex items-center gap-2"><Plus size={14}/> Ajouter</button>
                 </div>
               </div>

               {showAddForm && (
                  <form onSubmit={handleAddProduct} className="bg-gray-50 p-6 mb-6 border border-gray-200">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <input placeholder="Nom" className="border p-2 text-sm" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                      <input placeholder="Marque" className="border p-2 text-sm" value={newProduct.brand} onChange={e => setNewProduct({...newProduct, brand: e.target.value})} />
                      <input type="number" placeholder="Prix" className="border p-2 text-sm" value={newProduct.price || ''} onChange={e => setNewProduct({...newProduct, price: parseFloat(e.target.value)})} />
                      <select className="border p-2 text-sm" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value as Category})}>
                        <option value="luxury">Luxe</option>
                        <option value="daily">Daily</option>
                      </select>
                      <input placeholder="Image URL" className="border p-2 text-sm col-span-2" value={newProduct.image} onChange={e => setNewProduct({...newProduct, image: e.target.value})} />
                      <textarea placeholder="Desc" className="border p-2 text-sm col-span-2" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
                    </div>
                    <button type="submit" className="bg-black text-white px-4 py-2 text-xs font-bold">Sauvegarder</button>
                  </form>
               )}

               <div className="grid gap-2">
                 {products.map(p => (
                   <div key={p.id} className="flex justify-between items-center p-3 border border-gray-100 bg-white">
                      <div className="flex items-center gap-3">
                        <img src={p.image} className="w-8 h-8 object-cover"/>
                        <div>
                          <p className="text-sm font-bold">{p.name}</p>
                          <p className="text-xs text-gray-500">{p.brand} - {formatPrice(p.price, currency)}</p>
                        </div>
                      </div>
                      <button onClick={() => deleteProduct(p.id)} className="text-gray-300 hover:text-red-500"><Trash2 size={16}/></button>
                   </div>
                 ))}
               </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};