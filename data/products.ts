import { Product } from '../types';

export const products: Product[] = [
  // --- LUXURY SELECTION ---
  {
    id: 'l1',
    name: 'Sac Marmont Matelassé',
    brand: 'Gucci',
    category: 'luxury',
    price: 1890,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800', // Front
      'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&q=80&w=800', // Detail
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=800', // Lifestyle
    ],
    description: "L'iconique sac porté épaule Marmont en cuir matelassé noir. Une pièce d'investissement intemporelle qui traverse les saisons. État : Neuf avec étiquette.",
    description_en: "The iconic Marmont shoulder bag in black matelassé leather. A timeless investment piece that transcends seasons. Condition: New with tags.",
    sizes: ['Unique'],
    isNew: false
  },
  {
    id: 'l2',
    name: 'Mocassins Jordaan',
    brand: 'Gucci',
    category: 'luxury',
    price: 795,
    image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800',
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1603482695570-3694f294df33?auto=format&fit=crop&q=80&w=800'
    ],
    description: "La quintessence du style preppy-chic. Cuir italien véritable. Livré avec housse de protection, boîte d'origine et certificat d'authenticité KTH.",
    description_en: "The quintessence of preppy-chic style. Genuine Italian leather. Delivered with dust bag, original box, and KTH certificate of authenticity.",
    sizes: ['36', '37', '38', '39', '40'],
    isNew: false
  },
  {
    id: 'l3',
    name: 'Trench-Coat Héritage',
    brand: 'Burberry',
    category: 'luxury',
    price: 2150,
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=800',
    description: "Le trench-coat classique. Gabardine de coton résistante à l'eau. Doublure check signature. Une pièce d'exception pour structurer votre silhouette.",
    description_en: "The classic trench coat. Water-resistant cotton gabardine. Signature check lining. An exceptional piece to structure your silhouette.",
    sizes: ['XS', 'S', 'M', 'L'],
    isNew: true
  },
  {
    id: 'l5',
    name: 'Sac à Main Hamilton',
    brand: 'Michael Kors',
    category: 'luxury',
    price: 350,
    image: 'https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&q=80&w=800',
    description: "Cuir Saffiano résistant. Cadenas signature MK. Un classique moderne pour la femme active. Certifié authentique.",
    description_en: "Durable Saffiano leather. MK signature padlock. A modern classic for the active woman. Certified authentic.",
    sizes: ['Unique'],
    isNew: true
  },
  {
    id: 'l6',
    name: 'Escarpins Vernis',
    brand: 'Guess',
    category: 'luxury',
    price: 145,
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=800',
    description: "Élégance pure. Bout pointu, talon stiletto 10cm. La touche finale parfaite pour une tenue de soirée.",
    description_en: "Pure elegance. Pointed toe, 10cm stiletto heel. The perfect finishing touch for an evening outfit.",
    sizes: ['36', '37', '38', '39'],
    isNew: true
  },

  // --- DAILY STYLE ---
  {
    id: 'd1',
    name: 'Blazer Oversize Structuré',
    brand: 'Zara',
    category: 'daily',
    price: 89,
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=800',
    description: "Blazer coupe masculine avec épaulettes marquées. Parfait pour structurer une silhouette casual ou décaler une robe de soirée.",
    description_en: "Masculine cut blazer with marked shoulder pads. Perfect for structuring a casual silhouette or offsetting an evening dress.",
    sizes: ['XS', 'S', 'M', 'L'],
    isNew: true
  },
  {
    id: 'd2',
    name: 'Jean Droit Vintage',
    brand: 'Mango',
    category: 'daily',
    price: 49,
    image: 'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&q=80&w=800',
    description: "Denim 100% coton, délavage moyen. La coupe parfaite pour le quotidien, inspirée des années 90. Polyvalence absolue.",
    description_en: "100% cotton denim, medium wash. The perfect everyday cut, inspired by the 90s. Absolute versatility.",
    sizes: ['34', '36', '38', '40', '42'],
    isNew: false
  },
  {
    id: 'd3',
    name: 'Chemise Popeline Blanche',
    brand: 'Stradivarius',
    category: 'daily',
    price: 29,
    image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&q=80&w=800',
    description: "Un basique indispensable. Coton léger, coupe légèrement ample. À porter rentrée dans un jean ou ouverte sur un top.",
    description_en: "An essential basic. Light cotton, slightly loose fit. Wear tucked into jeans or open over a top.",
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    isNew: false
  },
  {
    id: 'd4',
    name: 'Robe Midi Satinée',
    brand: 'Zara',
    category: 'daily',
    price: 59,
    originalPrice: 79,
    image: 'https://images.unsplash.com/photo-1612336307429-8a898d10e223?auto=format&fit=crop&q=80&w=800',
    description: "Finition satinée fluide. Dos nu élégant. Idéale pour une soirée d'été ou un événement cocktail.",
    description_en: "Fluid satin finish. Elegant open back. Ideal for a summer evening or cocktail event.",
    sizes: ['XS', 'S', 'M', 'L'],
    isNew: true
  }
];