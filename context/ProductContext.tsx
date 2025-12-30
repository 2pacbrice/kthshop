import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product } from '../types';
import { db } from '../services/firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, writeBatch, QuerySnapshot } from 'firebase/firestore';
import { products as initialProducts } from '../data/products';

interface ProductContextType {
  products: Product[];
  loading: boolean;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, data: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  seedDatabase: () => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider = ({ children }: { children?: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Récupérer les produits depuis Firestore
  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Timeout de protection (2.5s)
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Firestore request timed out')), 2500)
      );

      const fetchPromise = getDocs(collection(db, 'products'));

      const querySnapshot = await Promise.race([fetchPromise, timeoutPromise]) as QuerySnapshot;
      
      const dbProducts = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      
      if (dbProducts.length > 0) {
        setProducts(dbProducts);
      } else {
        console.log("Firestore vide, chargement catalogue par défaut.");
        setProducts(initialProducts);
      }
    } catch (error) {
      console.warn("Mode Fallback activé (Erreur/Timeout Firestore):", error);
      setProducts(initialProducts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const addProduct = async (product: Omit<Product, 'id'>) => {
    try {
      await addDoc(collection(db, 'products'), product);
      await fetchProducts(); 
    } catch (error) {
      console.error("Erreur ajout produit:", error);
      alert("Impossible d'ajouter le produit (Permissions insuffisantes ou hors ligne ?)");
    }
  };

  const updateProduct = async (id: string, data: Partial<Product>) => {
    try {
      await updateDoc(doc(db, 'products', id), data);
      await fetchProducts();
    } catch (error) {
      console.error("Erreur modification:", error);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      await fetchProducts();
    } catch (error) {
      console.error("Erreur suppression:", error);
    }
  };

  const seedDatabase = async () => {
    try {
      const batch = writeBatch(db);
      initialProducts.forEach(p => {
        const docRef = doc(collection(db, "products"));
        const { id, ...data } = p; 
        batch.set(docRef, data);
      });
      await batch.commit();
      await fetchProducts();
      alert("Catalogue importé avec succès !");
    } catch (error) {
      console.error("Erreur import seed:", error);
      alert("Erreur lors de l'import. Vérifiez vos droits admin.");
    }
  };

  return (
    <ProductContext.Provider value={{ products, loading, addProduct, updateProduct, deleteProduct, seedDatabase }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within a ProductProvider');
  return context;
};