export type Category = 'luxury' | 'daily';

export type Currency = 'EUR' | 'USD' | 'XAF' | 'XOF';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number; // Base price in EUR
  originalPrice?: number;
  image: string; // Image principale
  images?: string[]; // Galerie d'images additionnelles
  description: string; // Description FR par défaut
  description_en?: string; // Description EN optionnelle
  isNew?: boolean;
  sizes: string[];
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize: string;
}

export type SortOption = 'newest' | 'price-asc' | 'price-desc';

// --- NOUVEAUX TYPES FULL-STACK ---

export interface Review {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  date: any; // Firestore Timestamp
  verified: boolean; // Si l'utilisateur a acheté le produit (optionnel)
}

export interface Subscriber {
  id: string;
  email: string;
  subscribedAt: any;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'archived';
  createdAt: any;
}