import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  Timestamp,
  updateDoc
} from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { CartItem } from '../types';

interface Order {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  createdAt?: any;
}

interface UserProfile {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  city?: string;
  zip?: string;
  country?: string;
  orders: Order[];
  isAdmin?: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, firstName: string, lastName: string) => Promise<void>;
  logout: () => Promise<void>;
  addOrder: (items: CartItem[], total: number) => Promise<void>;
  updateProfileInfo: (data: Partial<UserProfile>) => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children?: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setFirebaseUser(currentUser);
      
      if (currentUser) {
        await fetchUserData(currentUser.uid, currentUser.email || '');
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const fetchUserData = async (uid: string, email: string) => {
    let userData: any = { firstName: '', lastName: '', isAdmin: false };
    let orders: Order[] = [];

    const fetchDataPromise = async () => {
      try {
        const userDocRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userDocRef);
        if (userSnap.exists()) {
          userData = userSnap.data();
        }
      } catch (e) { console.warn("Erreur profil:", e); }

      try {
        const ordersQuery = query(collection(db, 'orders'), where('userId', '==', uid));
        const ordersSnap = await getDocs(ordersQuery);
        orders = ordersSnap.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            date: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR'),
            createdAt: data.createdAt
          };
        }) as Order[];
        orders.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      } catch (e) { console.warn("Erreur commandes:", e); }
    };

    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Auth fetch timeout')), 2500)
    );

    try {
      await Promise.race([fetchDataPromise(), timeoutPromise]);
    } catch (error) {
      console.warn("Chargement données utilisateur incomplet (Timeout/Offline).");
    }

    setUser({ 
      email, 
      firstName: userData.firstName || '', 
      lastName: userData.lastName || '',
      phone: userData.phone || '',
      address: userData.address || '',
      city: userData.city || '',
      zip: userData.zip || '',
      country: userData.country || 'France',
      isAdmin: !!userData.isAdmin, 
      orders 
    });
  };

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const register = async (email: string, pass: string, firstName: string, lastName: string) => {
    const res = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(res.user, { displayName: `${firstName} ${lastName}` });

    try {
      await setDoc(doc(db, 'users', res.user.uid), {
        firstName,
        lastName,
        email,
        isAdmin: false,
        createdAt: Timestamp.now()
      });
    } catch (e) {
      console.error("Erreur création profil Firestore:", e);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const updateProfileInfo = async (data: Partial<UserProfile>) => {
    if (!firebaseUser || !user) return;
    
    // 1. Update Firestore
    const userRef = doc(db, 'users', firebaseUser.uid);
    await updateDoc(userRef, data);

    // 2. Update Auth Profile (Display Name) if name changed
    if (data.firstName || data.lastName) {
       const newFirst = data.firstName || user.firstName;
       const newLast = data.lastName || user.lastName;
       await updateProfile(firebaseUser, { displayName: `${newFirst} ${newLast}` });
    }

    // 3. Update Local State
    setUser(prev => prev ? { ...prev, ...data } : null);
  };

  const addOrder = async (items: CartItem[], total: number) => {
    if (!firebaseUser) return;

    try {
      const newOrder = {
        userId: firebaseUser.uid,
        customerEmail: firebaseUser.email,
        items,
        total,
        status: 'processing',
        createdAt: Timestamp.now(),
        paymentStatus: 'paid'
      };

      await addDoc(collection(db, 'orders'), newOrder);
      await fetchUserData(firebaseUser.uid, firebaseUser.email!);
    } catch (e) {
      console.error("Erreur sauvegarde commande:", e);
    }
  };

  const isAdmin = !!user?.isAdmin || user?.email === 'admin@kthshop.com' || user?.email === 'sopbrice@gmail.com';

  return (
    <AuthContext.Provider value={{ 
      user, 
      firebaseUser,
      isAuthenticated: !!firebaseUser, 
      isAdmin,
      login, 
      register, 
      logout, 
      addOrder,
      updateProfileInfo,
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};