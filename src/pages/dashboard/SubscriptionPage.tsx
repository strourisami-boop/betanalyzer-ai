import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, Check, Star, Zap, Loader2, Calendar, Sparkles } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { fetchSubscription } from '@/lib/data';
import { processPaymentSubscription, redirectToFedaPay, IS_TEST_MODE } from '@/services/fedapayService';
import { PLAN_CONFIGS, PAYMENT_METHODS } from '@/types';
import type { Plan, Subscription, PaymentMethod } from '@/types';
import { formatMoney, formatDate, planLabel, cn } from '@/lib/utils';

const ICONS = { free: Star, premium: Check, vip: Crown };

export function SubscriptionPage() {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutPlan, setCheckoutPlan] = useState<Plan | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(PAYMENT_METHODS[0]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const sub = await fetchSubscription();
        setSubscription(sub);
      } catch {
        toast('Erreur lors du chargement de l\'abonnement', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const currentPlan = profile?.plan ?? 'free';

  const handleSubscribe = async () => {
    if (!checkoutPlan || checkoutPlan === 'free') return;
    setProcessing(true);
    try {
      const result = await processPaymentSubscription(checkoutPlan, selectedMethod);
      if (result.redirectUrl) {
        redirectToFedaPay(result.redirectUrl);
        return;
      }
      if (!result.subscription) {
        toast('Le paiement a réussi mais l\'activation a échoué. Contactez le support.', 'warning');
        return;
      }
      await refreshProfile();
      toast(`Abonnement ${planLabel(checkoutPlan)} activé !`, 'success');
      setCheckoutPlan(null);
      const sub = await fetchSubscription();
      setSubscription(sub);
    } catch (err) {
      toast((err as Error).message || 'Erreur lors du paiement', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardShell>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Crown size={20} className="text-brand-warning" />
          <span className="text-sm text-brand-warning font-medium">Abonnement</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">Votre abonnement</h1>
        <p className="text-slate-400 mt-2">
          Choisissez le plan qui correspond à vos besoins.
        </p>
      </div>

      {IS_TEST_MODE && (
        <div className="mb-6 p-4 rounded-xl bg-brand-warning/10 border border-brand-warning/30 flex items-center gap-3">
          <Sparkles size={20} className="text-brand-warning shrink-0" />
          <div>
            <p className="text-sm font-semibold text-brand-warning">Mode test activé</p>
            <p className="text-xs text-slate-400">Les paiements sont simulés — aucune transaction réelle n'est effectuée. Le mode production sera activé une fois la clé secrète FedaPay configurée.</p>
          </div>
        </div>
      )}

      {subscription && subscription.status === 'active' && (
        <Card className="p-5 mb-6 bg-brand-secondary/5 border-brand-secondary/20">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-secondary/15 text-brand-secondary flex items-center justify-center">
              <Sparkles size={24} />
            </div>
            <div className="flex-1">
              <p className="font-display font-semibold text-white">Abonnement {planLabel(subscription.plan)} actif</p>
              <p className="text-sm text-slate-400 flex items-center gap-1.5">
                <Calendar size={12} /> Expire le {subscription.expires_at ? formatDate(subscription.expires_at) : '—'}
              </p>
            </div>
            <Badge className="bg-brand-secondary/15 text-brand-secondary">Actif</Badge>
          </div>
        </Card>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {Object.values(PLAN_CONFIGS).map((plan, i) => {
          const Icon = ICONS[plan.id];
          const isCurrent = currentPlan === plan.id;
          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className={cn('p-6 h-full flex flex-col', plan.highlight && 'border-brand-primary/40 shadow-glow')}>
                {plan.highlight && (
                  <div className="mb-3">
                    <Badge className="bg-brand-gradient text-white">Le plus populaire</Badge>
                  </div>
                )}
                <div className="flex items-center gap-3 mb-4">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', plan.highlight ? 'bg-brand-primary/20 text-brand-primary' : 'bg-white/5 text-slate-300')}>
                    <Icon size={20} />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{plan.name}</h3>
                </div>
                <div className="mb-5">
                  <span className="text-3xl font-bold font-display text-white">
                    {plan.price === 0 ? 'Gratuit' : formatMoney(plan.price, plan.currency)}
                  </span>
                  {plan.price > 0 && <span className="text-sm text-slate-500"> /mois</span>}
                </div>
                <ul className="space-y-2.5 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-300">
                      <Check size={15} className="text-brand-secondary mt-0.5 shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                {isCurrent ? (
                  <Button variant="ghost" size="md" className="w-full" disabled>
                    Plan actuel
                  </Button>
                ) : plan.id === 'free' ? (
                  <Button variant="ghost" size="md" className="w-full" disabled>
                    Basique
                  </Button>
                ) : (
                  <Button
                    variant={plan.highlight ? 'primary' : 'ghost'}
                    size="md"
                    className="w-full"
                    onClick={() => setCheckoutPlan(plan.id)}
                  >
                    Choisir {plan.name}
                  </Button>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {checkoutPlan && (
        <CheckoutModal
          plan={checkoutPlan}
          selectedMethod={selectedMethod}
          onSelectMethod={setSelectedMethod}
          onClose={() => setCheckoutPlan(null)}
          onConfirm={handleSubscribe}
          processing={processing}
        />
      )}
    </DashboardShell>
  );
}

function CheckoutModal({
  plan, selectedMethod, onSelectMethod, onClose, onConfirm, processing,
}: {
  plan: Plan;
  selectedMethod: PaymentMethod;
  onSelectMethod: (m: PaymentMethod) => void;
  onClose: () => void;
  onConfirm: () => void;
  processing: boolean;
}) {
  const config = PLAN_CONFIGS[plan];
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    modalRef.current?.focus();
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        ref={modalRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="card p-6 max-w-md w-full focus:outline-none"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 id="checkout-modal-title" className="font-display text-lg font-bold text-white">Paiement — Plan {config.name}</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white" aria-label="Fermer">✕</button>
        </div>

        <div className="card p-4 mb-5 bg-bg-elevated">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-400">Plan</span>
            <span className="text-white font-semibold">{config.name}</span>
          </div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-400">Durée</span>
            <span className="text-white">30 jours</span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-2 border-t border-white/10">
            <span className="text-white">Total</span>
            <span className="text-brand-secondary">{formatMoney(config.price, config.currency)}</span>
          </div>
        </div>

        <p className="text-sm font-semibold text-white mb-3">Méthode de paiement</p>
        <div className="grid grid-cols-2 gap-2 mb-6">
          {PAYMENT_METHODS.map((m) => (
            <button
              key={m.id}
              onClick={() => onSelectMethod(m)}
              className={cn(
                'flex items-center gap-2 p-3 rounded-xl border text-sm transition',
                selectedMethod.id === m.id
                  ? 'bg-brand-primary/15 border-brand-primary/40 text-white'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
              )}
            >
              <Zap size={14} className={selectedMethod.id === m.id ? 'text-brand-primary' : 'text-slate-500'} />
              {m.name}
            </button>
          ))}
        </div>

        <Button onClick={onConfirm} disabled={processing} className="w-full" size="lg">
          {processing ? (<><Loader2 size={18} className="animate-spin" /> Traitement...</>) : `Payer ${formatMoney(config.price, config.currency)}`}
        </Button>
        <p className="text-xs text-slate-500 text-center mt-3">
          {IS_TEST_MODE ? 'Mode test — paiement simulé. ' : 'Paiement sécurisé. '} Facture générée automatiquement.
        </p>
      </motion.div>
    </div>
  );
}
