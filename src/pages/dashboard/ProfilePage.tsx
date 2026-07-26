import { useState, useEffect, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Globe, Crown, Calendar, Trophy, Save, Loader2, Ticket, Brain, Sparkles } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { updateProfile, fetchCoupons, fetchSubscription, countThisMonth } from '@/lib/data';
import { COUNTRIES, SPORTS } from '@/lib/constants';
import {
  formatDate, planLabel, getInitials,
} from '@/lib/utils';
import type { Plan, Coupon, Subscription } from '@/types';

const PLAN_BADGE: Record<Plan, string> = {
  free: 'bg-white/10 text-slate-300',
  premium: 'bg-brand-primary/15 text-brand-primary',
  vip: 'bg-brand-warning/15 text-brand-warning',
};

export function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState('France');
  const [favoriteSport, setFavoriteSport] = useState('football');
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<{ coupons: Coupon[]; subscription: Subscription | null; monthlyAnalyses: number }>({ coupons: [], subscription: null, monthlyAnalyses: 0 });

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setCountry(profile.country);
      setFavoriteSport(profile.favorite_sport);
    }
  }, [profile]);

  useEffect(() => {
    (async () => {
      try {
        const [coupons, subscription, monthlyAnalyses] = await Promise.all([
          fetchCoupons(),
          fetchSubscription(),
          countThisMonth('ai_logs'),
        ]);
        setStats({ coupons, subscription, monthlyAnalyses });
      } catch {
        // non-critical
      }
    })();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      await updateProfile(profile.id, {
        full_name: fullName,
        country,
        favorite_sport: favoriteSport,
      });
      await refreshProfile();
      toast('Profil mis à jour', 'success');
    } catch (err) {
      toast((err as Error).message || 'Erreur lors de la mise à jour', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return <LoadingScreen />;

  return (
    <DashboardShell>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <User size={20} className="text-brand-info" />
          <span className="text-sm text-brand-info font-medium">Profil</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">Mon profil</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 h-fit">
          <CardBody className="text-center">
            <div className="mb-4">
              <div className="w-24 h-24 rounded-2xl bg-brand-gradient flex items-center justify-center text-white font-bold text-3xl shadow-glow mx-auto">
                {getInitials(profile.full_name || 'U')}
              </div>
            </div>
            <h2 className="font-display text-lg font-bold text-white">{profile.full_name || 'Utilisateur'}</h2>
            <p className="text-sm text-slate-500 mb-3">{profile.email}</p>
            <Badge className={PLAN_BADGE[profile.plan]}>
              <Crown size={12} /> Plan {planLabel(profile.plan)}
            </Badge>

            <div className="grid grid-cols-3 gap-2 mt-5">
              <StatMini icon={Ticket} value={profile.coupons_remaining ?? 0} label="Coupons" />
              <StatMini icon={Brain} value={profile.analysis_count ?? 0} label="Analyses" />
              <StatMini icon={Sparkles} value={stats.monthlyAnalyses} label="Ce mois" />
            </div>

            <div className="mt-4 space-y-3 text-left">
              <InfoRow icon={Globe} label="Pays" value={profile.country} />
              <InfoRow icon={Trophy} label="Sport favori" value={profile.favorite_sport} />
              <InfoRow icon={Calendar} label="Membre depuis" value={formatDate(profile.created_at)} />
              {stats.subscription?.status === 'active' && stats.subscription.expires_at && (
                <InfoRow icon={Crown} label="Abonnement" value={`Expire le ${formatDate(stats.subscription.expires_at)}`} />
              )}
            </div>
          </CardBody>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Modifier le profil</CardTitle></CardHeader>
            <CardBody>
              <form onSubmit={handleSave} className="space-y-5">
                <div>
                  <label htmlFor="profile-name" className="label">Nom complet</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input id="profile-name" value={fullName} onChange={(e) => setFullName(e.target.value.slice(0, 80))} className="input pl-10" maxLength={80} required />
                  </div>
                </div>
                <div>
                  <label htmlFor="profile-email" className="label">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input id="profile-email" value={profile.email} disabled className="input pl-10 opacity-60 cursor-not-allowed" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">L'email ne peut pas être modifié.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="profile-country" className="label">Pays</label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <select id="profile-country" value={country} onChange={(e) => setCountry(e.target.value)} className="input pl-10">
                        {COUNTRIES.map((c) => <option key={c} value={c} className="bg-bg-card">{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="profile-sport" className="label">Sport favori</label>
                    <div className="relative">
                      <Trophy className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <select id="profile-sport" value={favoriteSport} onChange={(e) => setFavoriteSport(e.target.value)} className="input pl-10 capitalize">
                        {SPORTS.map((s) => <option key={s.value} value={s.value} className="bg-bg-card">{s.label}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
                <Button type="submit" disabled={saving} size="md">
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  Enregistrer
                </Button>
              </form>
            </CardBody>
          </Card>

          {stats.coupons.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Analyses récentes</CardTitle></CardHeader>
              <CardBody className="pt-4 space-y-2">
                {stats.coupons.slice(0, 5).map((c) => (
                  <div key={c.id} className="flex items-center gap-3 p-3 rounded-lg bg-bg-elevated text-sm">
                    <div className="w-8 h-8 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
                      <Ticket size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{c.name}</p>
                      <p className="text-xs text-slate-500">{formatDate(c.created_at)} · {c.matches.length} matchs</p>
                    </div>
                    <span className="font-bold text-white shrink-0">{c.total_odds}</span>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

function StatMini({ icon: Icon, value, label }: { icon: typeof User; value: number; label: string }) {
  return (
    <div className="p-3 rounded-xl bg-bg-elevated text-center">
      <Icon size={16} className="mx-auto text-brand-primary mb-1" />
      <div className="text-lg font-bold font-display text-white">{value}</div>
      <div className="text-[10px] text-slate-500">{label}</div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof User; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-bg-elevated">
      <div className="w-8 h-8 rounded-lg bg-white/5 text-slate-400 flex items-center justify-center shrink-0">
        <Icon size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm font-semibold text-white capitalize truncate">{value}</p>
      </div>
    </div>
  );
}
