import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Globe, Eye, EyeOff, UserPlus } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { COUNTRIES } from '@/lib/constants';

export function RegisterPage() {
  const { signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('France');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      toast('Veuillez remplir tous les champs', 'warning');
      return;
    }
    if (password.length < 8) {
      toast('Le mot de passe doit contenir au moins 8 caractères', 'warning');
      return;
    }
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      toast('Le mot de passe doit contenir majuscules, minuscules et chiffres', 'warning');
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, fullName, country);
    setLoading(false);
    if (error) {
      toast(error, 'error');
    } else {
      toast('Compte créé avec succès ! Bienvenue sur BetAnalyzer AI.', 'success');
      navigate('/app/dashboard');
    }
  };

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Commencez gratuitement, sans carte de crédit"
      footer={
        <>
          Déjà un compte ?{' '}
          <Link to="/login" className="text-brand-primary hover:underline font-medium">
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="reg-name" className="label">Nom complet</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              id="reg-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value.slice(0, 80))}
              placeholder="Jean Dupont"
              className="input pl-10"
              maxLength={80}
              required
            />
          </div>
        </div>
        <div>
          <label htmlFor="reg-email" className="label">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.com"
              className="input pl-10"
              autoComplete="email"
              required
            />
          </div>
        </div>
        <div>
          <label className="label">Pays</label>
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <select value={country} onChange={(e) => setCountry(e.target.value)} className="input pl-10">
              {COUNTRIES.map((c) => (
                <option key={c} value={c} className="bg-bg-card">{c}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="reg-password" className="label">Mot de passe</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              id="reg-password"
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input pl-10 pr-10"
              autoComplete="new-password"
              required
              minLength={8}
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
            >
              {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? 'Création...' : (<><UserPlus size={18} /> Créer mon compte</>)}
        </Button>
        <p className="text-xs text-slate-500 text-center">
          En créant un compte, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
        </p>
      </form>
    </AuthLayout>
  );
}
