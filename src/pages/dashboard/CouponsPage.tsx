import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Ticket, Loader2, Zap, Save, RotateCcw, Target, Trophy } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { generateCoupon, computeCouponStats } from '@/lib/ai';
import { saveCouponFromInput, checkCouponLimit } from '@/lib/data';
import { RISK_LEVELS } from '@/types';
import { TARGET_ODDS_PRESETS, MATCH_COUNT_PRESETS } from '@/lib/constants';
import type { MatchPick, RiskLevel } from '@/types';
import {
  confidenceBg, riskColor, riskLabel, cn,
} from '@/lib/utils';

export function CouponsPage() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [desiredOdds, setDesiredOdds] = useState(3.0);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('medium');
  const [maxMatches, setMaxMatches] = useState(4);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [picks, setPicks] = useState<MatchPick[] | null>(null);
  const [couponRemaining, setCouponRemaining] = useState<number | string | null>(null);

  const plan = profile?.plan ?? 'free';

  useEffect(() => {
    checkCouponLimit(plan).then(({ remaining }) => setCouponRemaining(remaining)).catch(() => {});
  }, [plan]);

  const handleGenerate = async () => {
    try {
      const { allowed, remaining } = await checkCouponLimit(plan);
      if (!allowed) {
        toast('Limite de coupons atteinte aujourd\'hui. Passez Premium pour des coupons illimités.', 'warning');
        return;
      }
      setCouponRemaining(remaining);
    } catch {
      toast('Impossible de vérifier votre limite. Réessayez.', 'warning');
      setLoading(false);
      return;
    }
    setLoading(true);
    setPicks(null);
    try {
      const generated = generateCoupon({
        desiredOdds,
        riskLevel,
        maxMatches,
      });
      setPicks(generated);
      toast(`${generated.length} matchs sélectionnés`, 'success');
    } catch {
      toast('Erreur lors de la génération du coupon', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!picks || picks.length === 0) return;
    setSaving(true);
    try {
      const name = `Coupon ${riskLabel(riskLevel)} — ${new Date().toLocaleDateString('fr-FR')}`;
      await saveCouponFromInput({ desiredOdds, riskLevel, maxMatches }, name);
      toast('Coupon sauvegardé dans l\'historique', 'success');
    } catch {
      toast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const stats = picks ? computeCouponStats(picks) : null;

  return (
    <DashboardShell>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Ticket size={20} className="text-brand-secondary" />
          <span className="text-sm text-brand-secondary font-medium">Coupons IA</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">Générateur de coupons</h1>
        <p className="text-slate-400 mt-2">
          Générez automatiquement un coupon selon votre cote souhaitée et votre niveau de risque.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 h-fit">
          <CardHeader><CardTitle>Paramètres du coupon</CardTitle></CardHeader>
          <CardBody className="space-y-5">
            <div>
              <label htmlFor="coupon-odds" className="label">Cote totale souhaitée: {desiredOdds.toFixed(1)}</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {TARGET_ODDS_PRESETS.map((o) => (
                  <button
                    key={o}
                    onClick={() => setDesiredOdds(o)}
                    aria-pressed={desiredOdds === o}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-semibold border transition',
                      desiredOdds === o
                        ? 'bg-brand-primary/15 border-brand-primary/40 text-brand-primary'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    )}
                  >
                    {o}
                  </button>
                ))}
              </div>
              <input
                id="coupon-odds"
                type="range" min={1.5} max={20} step={0.5}
                value={desiredOdds}
                onChange={(e) => setDesiredOdds(Number(e.target.value))}
                className="w-full accent-brand-primary"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>1.5</span><span>20.0</span>
              </div>
            </div>

            <div>
              <label htmlFor="coupon-matches" className="label">Nombre de matchs: {maxMatches}</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {MATCH_COUNT_PRESETS.map((n) => (
                  <button
                    key={n}
                    onClick={() => setMaxMatches(n)}
                    aria-pressed={maxMatches === n}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-semibold border transition',
                      maxMatches === n
                        ? 'bg-brand-secondary/15 border-brand-secondary/40 text-brand-secondary'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <input
                id="coupon-matches"
                type="range" min={1} max={10} step={1}
                value={maxMatches}
                onChange={(e) => setMaxMatches(Number(e.target.value))}
                className="w-full accent-brand-secondary"
              />
            </div>

            <div>
              <label className="label">Niveau de risque</label>
              <div className="grid grid-cols-3 gap-2">
                {RISK_LEVELS.map((r) => (
                  <button
                    key={r.value}
                    onClick={() => setRiskLevel(r.value)}
                    aria-pressed={riskLevel === r.value}
                    className={cn(
                      'px-3 py-2.5 rounded-xl text-xs font-semibold border transition',
                      riskLevel === r.value
                        ? r.value === 'safe'
                          ? 'bg-brand-secondary/15 border-brand-secondary/40 text-brand-secondary'
                          : r.value === 'medium'
                          ? 'bg-brand-warning/15 border-brand-warning/40 text-brand-warning'
                          : 'bg-brand-danger/15 border-brand-danger/40 text-brand-danger'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    )}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {RISK_LEVELS.find((r) => r.value === riskLevel)?.description}
              </p>
            </div>

            <Button onClick={handleGenerate} disabled={loading} className="w-full" size="lg">
              {loading ? (<><Loader2 size={18} className="animate-spin" /> Génération...</>) : (<><Zap size={18} /> Générer le coupon</>)}
            </Button>
          </CardBody>
        </Card>

        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Card className="p-12 flex flex-col items-center">
                  <Loader2 size={40} className="animate-spin text-brand-secondary mb-4" />
                  <p className="text-slate-400 font-medium">Génération du coupon IA...</p>
                  <p className="text-xs text-slate-600 mt-2">Sélection des meilleurs matchs selon vos critères</p>
                </Card>
              </motion.div>
            ) : picks && picks.length > 0 && stats ? (
              <motion.div key="coupon" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="overflow-hidden">
                  <div className="p-6 bg-gradient-to-r from-brand-primary/10 to-brand-secondary/10 border-b border-white/10">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-brand-gradient flex items-center justify-center text-white">
                          <Ticket size={20} />
                        </div>
                        <div>
                          <h2 className="font-display font-bold text-white">Coupon IA généré</h2>
                          <p className="text-xs text-slate-400">{picks.length} matchs · Risque {riskLabel(riskLevel)}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handleGenerate} variant="ghost" size="sm">
                          <RotateCcw size={14} /> Régénérer
                        </Button>
                        <Button onClick={handleSave} disabled={saving} size="sm">
                          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                          Sauvegarder
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 divide-x divide-white/10 border-b border-white/10">
                    <div className="p-4 text-center">
                      <p className="text-xs text-slate-500 mb-1">Cote totale</p>
                      <p className="text-2xl font-bold font-display text-white">{stats.totalOdds}</p>
                    </div>
                    <div className="p-4 text-center">
                      <p className="text-xs text-slate-500 mb-1">Probabilité</p>
                      <p className="text-2xl font-bold font-display text-brand-secondary">{stats.probability}%</p>
                    </div>
                    <div className="p-4 text-center">
                      <p className="text-xs text-slate-500 mb-1">Confiance</p>
                      <p className={cn('text-2xl font-bold font-display', stats.confidence >= 70 ? 'text-brand-secondary' : stats.confidence >= 50 ? 'text-brand-warning' : 'text-brand-danger')}>
                        {stats.confidence}%
                      </p>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    {picks.map((pick, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="flex items-center gap-4 p-4 rounded-xl bg-bg-elevated border border-white/5"
                      >
                        <div className="w-8 h-8 rounded-lg bg-white/5 text-slate-400 flex items-center justify-center text-sm font-bold shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-slate-500 mb-0.5">{pick.competition}</p>
                          <p className="text-sm font-semibold text-white truncate">{pick.homeTeam} vs {pick.awayTeam}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <Badge className="bg-brand-primary/10 text-brand-primary">{pick.market}</Badge>
                            <span className="text-xs text-slate-400">{pick.prediction}</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-lg font-bold text-white">{pick.odds}</p>
                          <Badge className={confidenceBg(pick.confidence)}>{pick.confidence}%</Badge>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="p-4 border-t border-white/10 bg-bg-elevated/50">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1.5"><Target size={12} /> Cote totale calculée</span>
                      <span className="flex items-center gap-1.5"><Trophy size={12} /> Gain potentiel (100 XOF)</span>
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xl font-bold text-white">{stats.totalOdds}</span>
                      <span className="text-xl font-bold text-brand-secondary">{Math.round(stats.totalOdds * 100)} XOF</span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card className="p-12">
                  <EmptyState
                    icon={<Ticket size={28} />}
                    title="Générez votre premier coupon"
                    description="Choisissez vos paramètres à gauche et cliquez sur Générer pour créer un coupon IA."
                    action={<Button onClick={handleGenerate} size="md"><Zap size={16} /> Générer maintenant</Button>}
                  />
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {profile?.plan === 'free' && (
        <Card className="mt-6 p-4 bg-brand-warning/5 border-brand-warning/20">
          <p className="text-sm text-slate-300">
            Plan gratuit: 1 coupon par jour.
            {couponRemaining !== null && couponRemaining !== '∞' && ` ${couponRemaining} restant${couponRemaining !== 1 ? 's' : ''} aujourd'hui.`}{' '}
            <Link to="/app/abonnement" className="text-brand-primary hover:underline font-medium">Passez Premium</Link> pour des coupons illimités.
          </p>
        </Card>
      )}
    </DashboardShell>
  );
}
