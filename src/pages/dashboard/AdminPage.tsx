import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield, Users, DollarSign, Ticket, TrendingUp, Activity,
  Crown, Search,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StatCardSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { RevenueLineChart, CouponsBarChart, PlanDoughnut, CountriesBar } from '@/components/charts/Charts';
import { supabase } from '@/lib/supabase';
import type { Profile, Payment, Coupon } from '@/types';
import {
  formatMoney, formatDate, planLabel, statusColor, statusLabel, cn,
} from '@/lib/utils';

interface AdminStats {
  totalUsers: number;
  totalRevenue: number;
  totalCoupons: number;
  activeSubscriptions: number;
  dailyUsers: number;
  monthlyUsers: number;
}

interface ProfileRow extends Profile {
  coupon_count?: number;
}

export function AdminPage() {
  const { toast } = useToast();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [
          { data: pRows },
          { data: payRows },
          { data: cRows },
          { count: totalCoupons },
        ] = await Promise.all([
          supabase.from('profiles').select('*').order('created_at', { ascending: false }),
          supabase.from('payments').select('*').order('created_at', { ascending: false }),
          supabase.from('coupons').select('*').order('created_at', { ascending: false }),
          supabase.from('coupons').select('*', { count: 'exact', head: true }),
        ]);

        const prof = (pRows ?? []) as Profile[];
        const pays = (payRows ?? []) as Payment[];
        const coup = (cRows ?? []) as Coupon[];

        setProfiles(prof);
        setPayments(pays);
        setCoupons(coup);

        const now = new Date();
        const dayAgo = new Date(now.getTime() - 86400000);
        const monthAgo = new Date(now.getTime() - 30 * 86400000);
        const dailyUsers = prof.filter((p) => new Date(p.updated_at) > dayAgo).length;
        const monthlyUsers = prof.filter((p) => new Date(p.updated_at) > monthAgo).length;

        setStats({
          totalUsers: prof.length,
          totalRevenue: pays.filter((p) => p.status === 'succeeded').reduce((s, p) => s + p.amount, 0),
          totalCoupons: totalCoupons ?? coup.length,
          activeSubscriptions: prof.filter((p) => p.plan !== 'free').length,
          dailyUsers,
          monthlyUsers,
        });
      } catch {
        toast('Erreur lors du chargement des données admin', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const statCards = [
    { label: 'Utilisateurs', value: stats?.totalUsers ?? 0, icon: Users, color: 'text-brand-primary', bg: 'bg-brand-primary/10' },
    { label: 'Revenus totaux', value: formatMoney(stats?.totalRevenue ?? 0), icon: DollarSign, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10' },
    { label: 'Coupons générés', value: stats?.totalCoupons ?? 0, icon: Ticket, color: 'text-brand-warning', bg: 'bg-brand-warning/10' },
    { label: 'Abonnements actifs', value: stats?.activeSubscriptions ?? 0, icon: Crown, color: 'text-brand-info', bg: 'bg-brand-info/10' },
    { label: 'Utilisateurs/jour', value: stats?.dailyUsers ?? 0, icon: Activity, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10' },
    { label: 'Utilisateurs/mois', value: stats?.monthlyUsers ?? 0, icon: TrendingUp, color: 'text-brand-primary', bg: 'bg-brand-primary/10' },
  ];

  const revenueData = (() => {
    const days: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const value = payments
        .filter((p) => p.status === 'succeeded' && p.created_at.slice(0, 10) === key)
        .reduce((s, p) => s + p.amount, 0);
      days.push({ label: d.toLocaleDateString('fr-FR', { weekday: 'short' }), value });
    }
    return days;
  })();

  const couponsData = (() => {
    const days: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const value = coupons.filter((c) => c.created_at.slice(0, 10) === key).length;
      days.push({ label: d.toLocaleDateString('fr-FR', { weekday: 'short' }), value });
    }
    return days;
  })();

  const planData = [
    { label: 'Gratuit', value: profiles.filter((p) => p.plan === 'free').length, color: '#64748b' },
    { label: 'Premium', value: profiles.filter((p) => p.plan === 'premium').length, color: '#2563EB' },
    { label: 'VIP', value: profiles.filter((p) => p.plan === 'vip').length, color: '#F59E0B' },
  ];

  const countryMap = new Map<string, number>();
  profiles.forEach((p) => countryMap.set(p.country, (countryMap.get(p.country) ?? 0) + 1));
  const countryData = Array.from(countryMap.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const sportMap = new Map<string, number>();
  profiles.forEach((p) => sportMap.set(p.favorite_sport, (sportMap.get(p.favorite_sport) ?? 0) + 1));
  const topSports = Array.from(sportMap.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Conversion rate: paying users / total users
  const conversionRate = profiles.length > 0
    ? ((profiles.filter((p) => p.plan !== 'free').length / profiles.length) * 100).toFixed(1)
    : '0';

  // Popular odds ranges from coupons
  const oddsRanges = [
    { label: '1.5 - 2', min: 1.5, max: 2 },
    { label: '2 - 5', min: 2, max: 5 },
    { label: '5 - 10', min: 5, max: 10 },
    { label: '10+', min: 10, max: Infinity },
  ];
  const popularOdds = oddsRanges.map((r) => ({
    label: r.label,
    value: coupons.filter((c) => c.total_odds >= r.min && c.total_odds < r.max).length,
  }));

  // Weekly revenue
  const weeklyRevenue = payments
    .filter((p) => p.status === 'succeeded' && new Date(p.created_at) > new Date(Date.now() - 7 * 86400000))
    .reduce((s, p) => s + p.amount, 0);

  const filteredProfiles = profiles.filter((p) =>
    !search || p.email.toLowerCase().includes(search.toLowerCase()) ||
    p.full_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardShell>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Shield size={20} className="text-brand-danger" />
          <span className="text-sm text-brand-danger font-medium">Administration</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">Panneau d'administration</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />)
          : statCards.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card hover className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-xs text-slate-400">{s.label}</span>
                    <div className={cn('w-9 h-9 rounded-lg', s.bg, s.color, 'flex items-center justify-center')}>
                      <s.icon size={18} />
                    </div>
                  </div>
                  <div className="text-2xl font-bold font-display text-white">{s.value}</div>
                </Card>
              </motion.div>
            ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <RevenueLineChart data={revenueData} />
        <CouponsBarChart data={couponsData} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <PlanDoughnut data={planData} />
        <CountriesBar data={countryData} />
        <Card className="p-5">
          <h3 className="font-display font-semibold text-white text-sm mb-4">Top sports</h3>
          <div className="space-y-3">
            {topSports.map((s, i) => (
              <div key={s.label} className="flex items-center gap-3">
                <span className="text-xs text-slate-500 w-4">{i + 1}</span>
                <span className="text-sm text-white capitalize flex-1">{s.label}</span>
                <div className="flex-1 max-w-[120px]">
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-gradient rounded-full" style={{ width: `${(s.value / (topSports[0]?.value || 1)) * 100}%` }} />
                  </div>
                </div>
                <span className="text-xs font-semibold text-white w-6 text-right">{s.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <Card className="p-5">
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs text-slate-400">Taux de conversion</span>
            <TrendingUp size={16} className="text-brand-secondary" />
          </div>
          <div className="text-2xl font-bold font-display text-brand-secondary">{conversionRate}%</div>
          <p className="text-xs text-slate-500 mt-1">Utilisateurs payants / total</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs text-slate-400">Revenu hebdomadaire</span>
            <DollarSign size={16} className="text-brand-primary" />
          </div>
          <div className="text-2xl font-bold font-display text-white">{formatMoney(weeklyRevenue)}</div>
          <p className="text-xs text-slate-500 mt-1">7 derniers jours</p>
        </Card>
        <Card className="p-5">
          <h3 className="font-display font-semibold text-white text-sm mb-3">Cotes populaires</h3>
          <div className="space-y-2">
            {popularOdds.map((o) => (
              <div key={o.label} className="flex items-center gap-3">
                <span className="text-xs text-slate-400 w-16">{o.label}</span>
                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-gradient rounded-full" style={{ width: `${coupons.length > 0 ? (o.value / coupons.length) * 100 : 0}%` }} />
                </div>
                <span className="text-xs font-semibold text-white w-6 text-right">{o.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle>Gestion des utilisateurs</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher..."
                className="input pl-10 py-2 text-sm w-56"
              />
            </div>
          </div>
        </CardHeader>
        <CardBody className="pt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-white/10">
                <th className="pb-3 font-medium">Utilisateur</th>
                <th className="pb-3 font-medium">Pays</th>
                <th className="pb-3 font-medium">Plan</th>
                <th className="pb-3 font-medium">Rôle</th>
                <th className="pb-3 font-medium">Inscrit le</th>
              </tr>
            </thead>
            <tbody>
              {filteredProfiles.slice(0, 20).map((p) => (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-brand-gradient flex items-center justify-center text-white text-xs font-semibold shrink-0">
                        {p.full_name?.[0]?.toUpperCase() ?? 'U'}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{p.full_name || 'Sans nom'}</p>
                        <p className="text-xs text-slate-500 truncate">{p.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-slate-300">{p.country}</td>
                  <td className="py-3">
                    <Badge className={p.plan === 'vip' ? 'bg-brand-warning/15 text-brand-warning' : p.plan === 'premium' ? 'bg-brand-primary/15 text-brand-primary' : 'bg-white/10 text-slate-300'}>
                      {planLabel(p.plan)}
                    </Badge>
                  </td>
                  <td className="py-3">
                    <Badge className={p.role === 'admin' ? 'bg-brand-danger/15 text-brand-danger' : 'bg-white/10 text-slate-300'}>
                      {p.role}
                    </Badge>
                  </td>
                  <td className="py-3 text-slate-400 text-xs">{formatDate(p.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>

      <Card>
        <CardHeader><CardTitle>Paiements récents</CardTitle></CardHeader>
        <CardBody className="pt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-white/10">
                <th className="pb-3 font-medium">Utilisateur</th>
                <th className="pb-3 font-medium">Plan</th>
                <th className="pb-3 font-medium">Méthode</th>
                <th className="pb-3 font-medium">Montant</th>
                <th className="pb-3 font-medium">Statut</th>
                <th className="pb-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.slice(0, 10).map((p) => {
                const user = profiles.find((pr) => pr.id === p.user_id);
                return (
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition">
                    <td className="py-3 text-slate-300">{user?.email ?? p.user_id.slice(0, 8)}</td>
                    <td className="py-3"><Badge className="bg-brand-primary/10 text-brand-primary">{planLabel(p.plan)}</Badge></td>
                    <td className="py-3 text-slate-300">{p.method}</td>
                    <td className="py-3 font-semibold text-white">{formatMoney(p.amount, p.currency)}</td>
                    <td className="py-3"><Badge className={statusColor(p.status)}>{statusLabel(p.status)}</Badge></td>
                    <td className="py-3 text-slate-400 text-xs">{formatDate(p.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </DashboardShell>
  );
}
