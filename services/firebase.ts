import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Configuration de ton projet KTHshop
const firebaseConfig = {
  apiKey: "AIzaSyCW1-MtrZi7c8xXpNjk92cGmKqnaJE8wpY",
  authDomain: "kthshop-15261.firebaseapp.com",
  projectId: "kthshop-15261",
  storageBucket: "kthshop-15261.firebasestorage.app",
  messagingSenderId: "1091979827336",
  appId: "1:1091979827336:web:498481a5580118faa5e73d",
  measurementId: "G-J8BM5BB8FP"
};

// Initialisation de l'application
const app = initializeApp(firebaseConfig);

// Initialisation des services
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;