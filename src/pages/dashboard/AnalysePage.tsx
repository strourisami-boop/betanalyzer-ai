import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Loader2, Trophy, Target, TrendingUp, Sparkles,
  ChevronRight, Zap, ShieldCheck, Activity,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { analyzeMatchSmart, RateLimitError } from '@/lib/ai';
import { saveAiLog, checkAnalysisLimit } from '@/lib/data';
import { RISK_LEVELS, PLAN_CONFIGS } from '@/types';
import type { AiPrediction, RiskLevel, StatFactor } from '@/types';
import {
  confidenceBg, confidenceColor, riskColor, riskLabel, cn,
} from '@/lib/utils';

const COMPETITIONS = [
  'La Liga', 'Premier League', 'Bundesliga', 'Serie A', 'Ligue 1',
  'Ligue des Champions', 'Ligue Europa', 'Coupe du Monde', 'CAN', 'Autre',
];

const SAMPLE_TEAMS = [
  'Real Madrid', 'Barcelona', 'Manchester City', 'Liverpool', 'Bayern Munich',
  'PSG', 'Juventus', 'Inter Milan', 'Arsenal', 'Chelsea', 'Atletico Madrid',
  'Napoli', 'AC Milan', 'Tottenham', 'Manchester United', 'Borussia Dortmund',
];

function edgeColor(edge?: string): string {
  if (edge === 'home') return 'text-brand-secondary';
  if (edge === 'away') return 'text-brand-info';
  return 'text-slate-400';
}

function FactorRow({ factor }: { factor: StatFactor }) {
  return (
    <div className="grid grid-cols-12 gap-2 items-center py-2.5 px-3 rounded-lg hover:bg-white/5 transition text-sm">
      <div className="col-span-5 text-slate-300">{factor.label}</div>
      <div className={cn('col-span-3 text-right font-semibold', factor.edge === 'home' ? 'text-brand-secondary' : 'text-slate-300')}>
        {factor.homeValue}
      </div>
      <div className="col-span-1 text-center text-slate-600 text-xs">vs</div>
      <div className={cn('col-span-3 text-left font-semibold', factor.edge === 'away' ? 'text-brand-info' : 'text-slate-300')}>
        {factor.awayValue}
      </div>
    </div>
  );
}

export function AnalysePage() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [competition, setCompetition] = useState('Premier League');
  const [desiredOdds, setDesiredOdds] = useState(2.0);
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('medium');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiPrediction | null>(null);
  const [limitRemaining, setLimitRemaining] = useState<number | string | null>(null);

  const plan = profile?.plan ?? 'free';
  const planConfig = PLAN_CONFIGS[plan];

  useEffect(() => {
    checkAnalysisLimit(plan).then(({ remaining }) => setLimitRemaining(remaining)).catch(() => {});
  }, [plan]);

  const handleAnalyze = async () => {
    if (!homeTeam || !awayTeam) {
      toast('Veuillez saisir les deux équipes', 'warning');
      return;
    }
    if (homeTeam.toLowerCase() === awayTeam.toLowerCase()) {
      toast('Les équipes doivent être différentes', 'warning');
      return;
    }
    // Check usage limits
    const { allowed, remaining } = await checkAnalysisLimit(plan);
    if (!allowed) {
      toast('Limite d\'analyses atteinte. Passez Premium pour des analyses illimitées.', 'warning');
      return;
    }
    setLimitRemaining(remaining);
    setLoading(true);
    setResult(null);
    try {
      const prediction = await analyzeMatchSmart({
        homeTeam,
        awayTeam,
        competition,
        desiredOdds,
        riskLevel,
      });
      setResult(prediction);
      // Save log separately so analysis result isn't lost on log failure
      saveAiLog({
        match_label: prediction.matchLabel,
        competition: prediction.competition,
        prediction: prediction as unknown as Record<string, unknown> as never,
        confidence: prediction.confidence,
        risk_level: riskLevel,
      }).catch(() => { /* non-critical */ });
      toast('Analyse IA terminée', 'success');
    } catch (err) {
      if (err instanceof RateLimitError) {
        toast((err as Error).message, 'warning');
      } else {
        toast('Erreur lors de l\'analyse. Veuillez réessayer.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const fillSample = () => {
    const h = SAMPLE_TEAMS[Math.floor(Math.random() * SAMPLE_TEAMS.length)];
    let a = SAMPLE_TEAMS[Math.floor(Math.random() * SAMPLE_TEAMS.length)];
    while (a === h) a = SAMPLE_TEAMS[Math.floor(Math.random() * SAMPLE_TEAMS.length)];
    setHomeTeam(h);
    setAwayTeam(a);
  };

  return (
    <DashboardShell>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Brain size={20} className="text-brand-primary" />
          <span className="text-sm text-brand-primary font-medium">Analyse IA</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">Analyser un match</h1>
        <p className="text-slate-400 mt-2">
          L'IA analyse plus de 15 facteurs pour générer des prédictions haute confiance.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Paramètres de l'analyse</CardTitle>
          </CardHeader>
          <CardBody className="space-y-5">
            <div>
              <label htmlFor="analyse-competition" className="label">Compétition</label>
              <select id="analyse-competition" value={competition} onChange={(e) => setCompetition(e.target.value)} className="input">
                {COMPETITIONS.map((c) => (
                  <option key={c} value={c} className="bg-bg-card">{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="analyse-home" className="label">Équipe à domicile</label>
              <input
                id="analyse-home"
                list="teams"
                value={homeTeam}
                onChange={(e) => setHomeTeam(e.target.value)}
                placeholder="Ex: Manchester City"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="analyse-away" className="label">Équipe à l'extérieur</label>
              <input
                id="analyse-away"
                list="teams"
                value={awayTeam}
                onChange={(e) => setAwayTeam(e.target.value)}
                placeholder="Ex: Liverpool"
                className="input"
              />
            </div>
            <datalist id="teams">
              {SAMPLE_TEAMS.map((t) => <option key={t} value={t} />)}
            </datalist>

            <div>
              <label htmlFor="analyse-odds" className="label">Cote souhaitée: {desiredOdds.toFixed(1)}</label>
              <input
                id="analyse-odds"
                type="range"
                min={1.2}
                max={8}
                step={0.1}
                value={desiredOdds}
                onChange={(e) => setDesiredOdds(Number(e.target.value))}
                className="w-full accent-brand-primary"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>1.2</span><span>8.0</span>
              </div>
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

            <div className="flex gap-2">
              <Button onClick={handleAnalyze} disabled={loading} className="flex-1" size="md">
                {loading ? (<><Loader2 size={16} className="animate-spin" /> Analyse...</>) : (<><Brain size={16} /> Analyser</>)}
              </Button>
              <Button onClick={fillSample} variant="ghost" size="md">
                <Sparkles size={16} />
              </Button>
            </div>

            {plan === 'free' && limitRemaining !== null && (
              <div className="text-xs text-slate-500 bg-white/5 rounded-lg p-3 border border-white/10">
                Plan gratuit: {limitRemaining} analyse{limitRemaining !== 1 ? 's' : ''} restante{limitRemaining !== 1 ? 's' : ''} ce mois.
                <br />Passez Premium pour des analyses illimitées.
              </div>
            )}
          </CardBody>
        </Card>

        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Card className="p-12 flex flex-col items-center">
                  <div className="relative">
                    <Brain size={48} className="text-brand-primary animate-pulse" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 size={48} className="animate-spin text-brand-primary/30" />
                    </div>
                  </div>
                  <p className="text-slate-400 mt-6 font-medium">Analyse IA en cours...</p>
                  <p className="text-xs text-slate-600 mt-2">Examen de 15+ facteurs de performance</p>
                  <div className="mt-6 w-full max-w-xs space-y-2">
                    {['Forme récente', 'Confrontations directes', 'xG & xA', 'Blessures & suspensions'].map((t, i) => (
                      <motion.div
                        key={t}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.3 }}
                        className="flex items-center gap-2 text-xs text-slate-500"
                      >
                        <Activity size={12} className="text-brand-secondary" />
                        {t}
                      </motion.div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            ) : result ? (
              <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <PredictionResult prediction={result} riskLevel={riskLevel} />
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Card className="p-12">
                  <EmptyState
                    icon={<Brain size={28} />}
                    title="Aucune analyse pour le moment"
                    description="Saisissez deux équipes et lancez l'analyse IA pour obtenir des prédictions détaillées."
                  />
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardShell>
  );
}

function PredictionResult({ prediction, riskLevel }: { prediction: AiPrediction; riskLevel: RiskLevel }) {
  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-brand-primary/10 to-brand-secondary/10 border-b border-white/10">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <p className="text-xs text-slate-400 mb-1">{prediction.competition}</p>
              <h2 className="text-xl font-bold font-display text-white">{prediction.matchLabel}</h2>
            </div>
            <div className="flex gap-2">
              <Badge className={riskColor(riskLevel)}>Risque {riskLabel(riskLevel)}</Badge>
              <Badge className={confidenceBg(prediction.confidence)}>
                <ShieldCheck size={12} /> {prediction.confidence}% confiance
              </Badge>
            </div>
          </div>
          <div className="mt-4">
            <ProgressBar value={prediction.confidence} label="Confiance globale de l'IA" />
          </div>
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={18} className="text-brand-warning" />
            <h3 className="font-display font-semibold text-white">Score exact prédit</h3>
          </div>
          <div className="flex items-center justify-center gap-4 py-2">
            <div className="text-center">
              <p className="text-xs text-slate-500 mb-1">{prediction.homeTeam}</p>
              <p className="text-4xl font-bold font-display text-white">{prediction.correctScore.home}</p>
            </div>
            <span className="text-2xl text-slate-600">-</span>
            <div className="text-center">
              <p className="text-xs text-slate-500 mb-1">{prediction.awayTeam}</p>
              <p className="text-4xl font-bold font-display text-white">{prediction.correctScore.away}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Target size={18} className="text-brand-primary" />
            <h3 className="font-display font-semibold text-white">Meilleure prédiction</h3>
          </div>
          {prediction.recommendations[0] && (
            <div>
              <p className="text-sm text-slate-400">{prediction.recommendations[0].market}</p>
              <p className="text-lg font-bold text-white mt-1">{prediction.recommendations[0].pick}</p>
              <div className="flex items-center gap-3 mt-3">
                <Badge className="bg-brand-primary/15 text-brand-primary">
                  Cote {prediction.recommendations[0].odds}
                </Badge>
                <Badge className={confidenceBg(prediction.recommendations[0].confidence)}>
                  {prediction.recommendations[0].confidence}% confiance
                </Badge>
              </div>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle><div className="flex items-center gap-2"><Zap size={18} className="text-brand-secondary" /> Recommandations par marché</div></CardTitle>
        </CardHeader>
        <CardBody className="pt-4 space-y-2">
          {prediction.recommendations.map((rec, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4 p-3 rounded-xl bg-bg-elevated border border-white/5 hover:border-white/10 transition"
            >
              <div className="w-20 shrink-0">
                <Badge className="bg-white/5 text-slate-300">{rec.market}</Badge>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{rec.pick}</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-xs text-slate-500">Prob: {rec.probability}%</span>
                  <div className="flex-1 max-w-[100px]">
                    <ProgressBar value={rec.probability} className="h-1" />
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-lg font-bold text-white">{rec.odds}</p>
                <p className={cn('text-xs', confidenceColor(rec.confidence))}>{rec.confidence}%</p>
              </div>
              <ChevronRight size={16} className="text-slate-600 shrink-0" />
            </motion.div>
          ))}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle><div className="flex items-center gap-2"><TrendingUp size={18} className="text-brand-info" /> Facteurs analysés</div></CardTitle>
        </CardHeader>
        <CardBody className="pt-2">
          <div className="grid grid-cols-12 gap-2 px-3 py-2 text-xs font-semibold text-slate-500 border-b border-white/10">
            <div className="col-span-5">Statistique</div>
            <div className="col-span-3 text-right">{prediction.homeTeam}</div>
            <div className="col-span-1 text-center">vs</div>
            <div className="col-span-3 text-left">{prediction.awayTeam}</div>
          </div>
          {prediction.factors.map((f, i) => (
            <FactorRow key={i} factor={f} />
          ))}
        </CardBody>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <Brain size={18} className="text-brand-primary" />
          <h3 className="font-display font-semibold text-white">Raisonnement de l'IA</h3>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">{prediction.reasoning}</p>
      </Card>
    </div>
  );
}
