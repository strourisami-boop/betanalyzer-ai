import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '@/components/ui/Toast';
import { motion } from 'framer-motion';
import {
  Ticket, Brain, Crown, TrendingUp, ArrowRight,
  Zap, Target, BarChart3, Sparkles,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button, LinkButton } from '@/components/ui/Button';
import { StatCardSkeleton, CardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/context/AuthContext';
import { fetchCoupons, countThisMonth } from '@/lib/data';
import { PLAN_CONFIGS } from '@/types';
import type { Coupon } from '@/types';
import {
  confidenceBg, riskColor, riskLabel, planLabel, formatDateTime,
} from '@/lib/utils';

export function DashboardPage() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [analysisCount, setAnalysisCount] = useState(0);
  const [couponCount, setCouponCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [c, ac, cc] = await Promise.all([
          fetchCoupons(),
          countThisMonth('ai_logs'),
          countThisMonth('coupons'),
        ]);
        setCoupons(c.slice(0, 5));
        setAnalysisCount(ac);
        setCouponCount(cc);
      } catch {
        toast('Erreur lors du chargement des données', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const plan = profile?.plan ?? 'free';
  const planConfig = PLAN_CONFIGS[plan];
  const analysesRemaining = planConfig.analysesLimit === Infinity ? '∞' : Math.max(0, planConfig.analysesLimit - analysisCount);
  const couponsRemaining = planConfig.couponsLimit === Infinity ? '∞' : Math.max(0, planConfig.couponsLimit - couponCount);

  const stats = [
    {
      label: 'Coupons générés',
      value: couponCount,
      icon: Ticket,
      color: 'text-brand-primary',
      bg: 'bg-brand-primary/10',
    },
    {
      label: 'Analyses restantes',
      value: analysesRemaining,
      icon: Brain,
      color: 'text-brand-secondary',
      bg: 'bg-brand-secondary/10',
    },
    {
      label: 'Abonnement',
      value: planLabel(plan),
      icon: Crown,
      color: 'text-brand-warning',
      bg: 'bg-brand-warning/10',
    },
    {
      label: 'Taux de confiance moyen',
      value: coupons.length ? `${Math.round(coupons.reduce((a, c) => a + c.confidence, 0) / coupons.length)}%` : '—',
      icon: TrendingUp,
      color: 'text-brand-info',
      bg: 'bg-brand-info/10',
    },
  ];

  const quickActions = [
    { to: '/app/analyse', label: 'Analyser un match', icon: Brain, desc: 'Prédiction IA détaillée' },
    { to: '/app/coupons', label: 'Générer un coupon', icon: Ticket, desc: 'Coupon automatique' },
    { to: '/app/abonnement', label: 'Passer Premium', icon: Crown, desc: 'Analyses illimitées' },
    { to: '/app/historique', label: 'Voir l\'historique', icon: BarChart3, desc: 'Coupons passés' },
  ];

  return (
    <DashboardShell>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={18} className="text-brand-secondary" />
            <span className="text-sm text-brand-secondary font-medium">Bienvenue</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            Bonjour, {profile?.full_name?.split(' ')[0] || 'parieur'} 👋
          </h1>
          <p className="text-slate-400 mt-2">
            Voici un aperçu de votre activité BetAnalyzer AI.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
            : stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card hover className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-xs text-slate-400">{s.label}</span>
                      <div className={`w-9 h-9 rounded-lg ${s.bg} ${s.color} flex items-center justify-center`}>
                        <s.icon size={18} />
                      </div>
                    </div>
                    <div className="text-2xl font-bold font-display text-white">{s.value}</div>
                  </Card>
                </motion.div>
              ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Prédictions récentes</CardTitle>
              <Link to="/app/historique" className="text-xs text-brand-primary hover:underline flex items-center gap-1">
                Voir tout <ArrowRight size={12} />
              </Link>
            </CardHeader>
            <CardBody className="pt-4">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}
                </div>
              ) : coupons.length === 0 ? (
                <EmptyState
                  icon={<Ticket size={28} />}
                  title="Aucun coupon pour le moment"
                  description="Générez votre premier coupon IA pour voir vos prédictions ici."
                  action={<LinkButton to="/app/coupons" size="sm"><Zap size={16} /> Générer un coupon</LinkButton>}
                />
              ) : (
                <div className="space-y-3">
                  {coupons.map((c) => (
                    <div key={c.id} className="flex items-center gap-4 p-3 rounded-xl bg-bg-elevated border border-white/5 hover:border-white/10 transition">
                      <div className="w-10 h-10 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
                        <Target size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white truncate">{c.name}</p>
                        <p className="text-xs text-slate-500">{formatDateTime(c.created_at)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={riskColor(c.risk_level)}>{riskLabel(c.risk_level)}</Badge>
                        <Badge className={confidenceBg(c.confidence)}>{c.confidence}%</Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-white">{c.total_odds}</div>
                        <div className="text-xs text-slate-500">cote</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
            </CardHeader>
            <CardBody className="pt-4 space-y-2">
              {quickActions.map((a) => (
                <Link
                  key={a.to}
                  to={a.to}
                  className="flex items-center gap-3 p-3 rounded-xl bg-bg-elevated border border-white/5 hover:border-brand-primary/30 hover:bg-brand-primary/5 transition group"
                >
                  <div className="w-9 h-9 rounded-lg bg-white/5 text-slate-300 group-hover:text-brand-primary flex items-center justify-center transition">
                    <a.icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{a.label}</p>
                    <p className="text-xs text-slate-500">{a.desc}</p>
                  </div>
                  <ArrowRight size={14} className="text-slate-600 group-hover:text-brand-primary transition" />
                </Link>
              ))}
            </CardBody>
          </Card>
        </div>

        {plan === 'free' && (
          <Card className="p-6 bg-gradient-to-r from-brand-primary/10 to-brand-secondary/10 border-brand-primary/20">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-gradient flex items-center justify-center text-white">
                <Crown size={24} />
              </div>
              <div className="flex-1 text-center sm:text-left">
                <h3 className="font-display font-semibold text-white">Passez à Premium</h3>
                <p className="text-sm text-slate-400">Analyses illimitées, coupons illimités et export PDF.</p>
              </div>
              <LinkButton to="/app/abonnement" size="md">Voir les offres</LinkButton>
            </div>
          </Card>
        )}
      </motion.div>
    </DashboardShell>
  );
}
