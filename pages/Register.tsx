import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const Register = () => {
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(formData.email, formData.password, formData.firstName, formData.lastName);
      showToast('Compte créé avec succès !');
      navigate('/account');
    } catch (error: any) {
      // Gestion silencieuse : Ce n'est pas une erreur système, mais une erreur utilisateur "normale"
      if (error.code === 'auth/email-already-in-use') {
        showToast('Cet email possède déjà un compte. Redirection vers la connexion...', 'info');
        setTimeout(() => navigate('/login'), 1500);
      } else if (error.code === 'auth/weak-password') {
        showToast('Le mot de passe doit faire 6 caractères min.', 'error');
      } else {
        console.error("Erreur inscription:", error);
        showToast("Erreur lors de l'inscription.", 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="pt-32 pb-20 min-h-screen bg-kth-white flex flex-col items-center">
      <div className="w-full max-w-md bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-serif text-center mb-8">Créer un compte</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Prénom</label>
              <input required type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" />
            </div>
            <div>
              <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Nom</label>
              <input required type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Email</label>
            <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" />
          </div>
          <div>
            <label className="block text-xs uppercase font-bold text-gray-500 mb-2">Mot de passe</label>
            <input required type="password" name="password" value={formData.password} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:border-black outline-none" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-kth-black text-white px-8 py-4 uppercase text-xs font-bold tracking-widest hover:bg-gray-800 transition disabled:opacity-50">
            {loading ? 'Création...' : "S'inscrire"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Déjà un compte ? <Link to="/login" className="text-black underline">Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  );
};