import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      showToast('Bon retour parmi nous !');
      navigate('/account');
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/invalid-credential') {
        showToast('Email ou mot de passe incorrect.', 'error');
      } else {
        showToast('Erreur lors de la connexion.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 pb-20 min-h-screen bg-kth-white flex flex-col items-center">
      <div className="w-full max-w-md bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-serif text-center mb-8">Connexion</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Email</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Mot de passe</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none"
            />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-kth-black text-white px-8 py-4 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition disabled:opacity-50">
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Pas encore de compte ? <Link to="/register" className="text-black underline">Créer un compte</Link>
          </p>
        </div>
      </div>
    </div>
  );
};