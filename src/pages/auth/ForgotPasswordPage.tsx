import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, MailCheck } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast('Veuillez saisir votre email', 'warning');
      return;
    }
    setLoading(true);
    await resetPassword(email);
    setLoading(false);
    setSent(true);
    toast('Si un compte existe pour cet email, un lien de réinitialisation a été envoyé.', 'success');
  };

  return (
    <AuthLayout
      title="Mot de passe oublié"
      subtitle="Recevez un lien de réinitialisation par email"
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 text-brand-primary hover:underline font-medium">
          <ArrowLeft size={14} /> Retour à la connexion
        </Link>
      }
    >
      {sent ? (
        <div className="text-center py-6">
          <div className="w-14 h-14 rounded-2xl bg-brand-secondary/15 text-brand-secondary flex items-center justify-center mx-auto mb-4">
            <MailCheck size={28} />
          </div>
          <p className="text-slate-300 mb-2">Email envoyé !</p>
          <p className="text-sm text-slate-500">
            Vérifiez votre boîte de réception (et spams) pour le lien de réinitialisation.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="fp-email" className="label">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="fp-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="input pl-10"
              />
            </div>
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? 'Envoi...' : 'Envoyer le lien'}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
