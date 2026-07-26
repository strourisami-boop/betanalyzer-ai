import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Settings, Trash2, Loader2, AlertTriangle,
  ShieldCheck, Languages, Moon, Bell,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

export function SettingsPage() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('ba_dark_mode') !== 'false');
  const [notifications, setNotifications] = useState(() => localStorage.getItem('ba_notifications') !== 'false');
  const [language, setLanguage] = useState(() => localStorage.getItem('ba_language') ?? 'fr');
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteText, setDeleteText] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (deleteText !== 'SUPPRIMER') {
      toast('Veuillez taper « SUPPRIMER » pour confirmer', 'warning');
      return;
    }
    setDeleting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        throw new Error('Session expirée. Reconnectez-vous.');
      }
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-account`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
          Apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
        },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erreur lors de la suppression');
      }
      toast('Compte supprimé avec succès', 'success');
      await signOut();
      window.location.href = '/';
    } catch (err) {
      toast((err as Error).message || 'Erreur lors de la suppression', 'error');
      setDeleting(false);
    }
  };

  return (
    <DashboardShell>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Settings size={20} className="text-slate-400" />
          <span className="text-sm text-slate-400 font-medium">Paramètres</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">Paramètres</h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Apparence</CardTitle></CardHeader>
          <CardBody className="space-y-4">
            <ToggleRow
              icon={Moon}
              title="Mode sombre"
              desc="Interface sombre premium"
              value={darkMode}
              onChange={(v) => { setDarkMode(v); localStorage.setItem('ba_dark_mode', String(v)); }}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
          <CardBody className="space-y-4">
            <ToggleRow
              icon={Bell}
              title="Notifications"
              desc="Recevoir les alertes analyses et paiements"
              value={notifications}
              onChange={(v) => { setNotifications(v); localStorage.setItem('ba_notifications', String(v)); }}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Langue & région</CardTitle></CardHeader>
          <CardBody className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-bg-elevated">
              <div className="w-9 h-9 rounded-lg bg-white/5 text-slate-400 flex items-center justify-center">
                <Languages size={18} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">Langue</p>
                <p className="text-xs text-slate-500">Langue de l'interface</p>
              </div>
              <select value={language} onChange={(e) => { setLanguage(e.target.value); localStorage.setItem('ba_language', e.target.value); }} className="input w-32" aria-label="Langue de l'interface">
                <option value="fr" className="bg-bg-card">Français</option>
                <option value="en" className="bg-bg-card">English</option>
              </select>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Sécurité</CardTitle></CardHeader>
          <CardBody className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-brand-secondary/5 border border-brand-secondary/20">
              <ShieldCheck size={18} className="text-brand-secondary" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">Authentification sécurisée</p>
                <p className="text-xs text-slate-500">Votre compte est protégé</p>
              </div>
              <Badge className="bg-brand-secondary/15 text-brand-secondary">Actif</Badge>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6 border-brand-danger/20">
        <CardHeader>
          <CardTitle><div className="flex items-center gap-2 text-brand-danger"><AlertTriangle size={18} /> Zone dangereuse</div></CardTitle>
        </CardHeader>
        <CardBody>
          <p className="text-sm text-slate-400 mb-4">
            La suppression de votre compte est définitive. Toutes vos données (coupons, historique, paiements) seront perdues.
          </p>
          {!deleteConfirm ? (
            <Button variant="danger" size="md" onClick={() => setDeleteConfirm(true)}>
              <Trash2 size={16} /> Supprimer mon compte
            </Button>
          ) : (
            <motion.form
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleDelete}
              className="card p-4 bg-brand-danger/5 border-brand-danger/20"
            >
              <p className="text-sm font-semibold text-white mb-2">Confirmer la suppression</p>
              <p className="text-xs text-slate-400 mb-4">Cette action est irréversible. Tapez « SUPPRIMER » pour confirmer.</p>
              <input
                value={deleteText}
                onChange={(e) => setDeleteText(e.target.value)}
                placeholder="SUPPRIMER"
                className="input mb-3"
                aria-label="Tapez SUPPRIMER pour confirmer"
              />
              <div className="flex gap-2">
                <Button type="submit" variant="danger" size="md" disabled={deleting || deleteText !== 'SUPPRIMER'}>
                  {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  Confirmer la suppression
                </Button>
                <Button type="button" variant="ghost" size="md" onClick={() => { setDeleteConfirm(false); setDeleteText(''); }}>
                  Annuler
                </Button>
              </div>
            </motion.form>
          )}
        </CardBody>
      </Card>
    </DashboardShell>
  );
}

function ToggleRow({
  icon: Icon, title, desc, value, onChange,
}: {
  icon: typeof Moon; title: string; desc: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-bg-elevated">
      <div className="w-9 h-9 rounded-lg bg-white/5 text-slate-400 flex items-center justify-center">
        <Icon size={18} />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-white">{title}</p>
        <p className="text-xs text-slate-500">{desc}</p>
      </div>
      <button
        onClick={() => onChange(!value)}
        role="switch"
        aria-checked={value}
        aria-label={title}
        className={cn(
          'relative w-11 h-6 rounded-full transition-colors',
          value ? 'bg-brand-primary' : 'bg-white/10'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform',
            value && 'translate-x-5'
          )}
        />
      </button>
    </div>
  );
}
