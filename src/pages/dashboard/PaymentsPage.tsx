import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, Download, Receipt, Wallet } from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatCardSkeleton, CardSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { fetchPayments } from '@/lib/data';
import { downloadInvoice, verifyAndActivate } from '@/services/fedapayService';
import { supabase } from '@/lib/supabase';
import type { Payment } from '@/types';
import { formatMoney, formatDateTime, statusColor, statusLabel, planLabel } from '@/lib/utils';

export function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    (async () => {
      // Handle redirect back from FedaPay
      const status = searchParams.get('status');
      const ref = searchParams.get('ref');
      if (status && ref) {
        try {
          // Find the caller's pending payment by matching the reference.
          // In production, the edge function stores the transaction_id, so we
          // match by it. If not found, fall back to most recent pending.
          let pendingPay = null;
          const { data: refMatch } = await supabase
            .from('payments')
            .select('*')
            .eq('transaction_id', ref)
            .maybeSingle();
          if (refMatch) {
            pendingPay = refMatch;
          } else {
            const { data: recent } = await supabase
              .from('payments')
              .select('*')
              .eq('status', 'pending')
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle();
            pendingPay = recent;
          }
          if (pendingPay) {
            const plan = pendingPay.plan as 'premium' | 'vip';
            const result = await verifyAndActivate(pendingPay.id, ref, plan);
            toast(
              result.status === 'succeeded' && result.activated
                ? 'Paiement vérifié et abonnement activé !'
                : result.status === 'succeeded'
                ? 'Paiement vérifié.'
                : 'Paiement en cours de vérification.',
              result.status === 'succeeded' ? 'success' : 'info'
            );
          }
        } catch {
          toast('Vérification du paiement en cours...', 'info');
        }
      }

      try {
        const data = await fetchPayments();
        setPayments(data);
      } catch {
        toast('Erreur lors du chargement des paiements', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const totalSpent = payments
    .filter((p) => p.status === 'succeeded')
    .reduce((sum, p) => sum + p.amount, 0);

  const stats = [
    { label: 'Total dépensé', value: formatMoney(totalSpent, 'XOF'), icon: Wallet, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10' },
    { label: 'Transactions', value: payments.length, icon: CreditCard, color: 'text-brand-primary', bg: 'bg-brand-primary/10' },
    { label: 'Réussies', value: payments.filter((p) => p.status === 'succeeded').length, icon: Receipt, color: 'text-brand-info', bg: 'bg-brand-info/10' },
  ];

  return (
    <DashboardShell>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <CreditCard size={20} className="text-brand-primary" />
          <span className="text-sm text-brand-primary font-medium">Paiements</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">Historique des paiements</h1>
        <p className="text-slate-400 mt-2">Consultez et téléchargez vos factures.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => <StatCardSkeleton key={i} />)
          : stats.map((s) => (
              <Card key={s.label} hover className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs text-slate-400">{s.label}</span>
                  <div className={`w-9 h-9 rounded-lg ${s.bg} ${s.color} flex items-center justify-center`}>
                    <s.icon size={18} />
                  </div>
                </div>
                <div className="text-2xl font-bold font-display text-white">{s.value}</div>
              </Card>
            ))}
      </div>

      <Card>
        <CardHeader><CardTitle>Transactions</CardTitle></CardHeader>
        <CardBody className="pt-4">
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}</div>
          ) : payments.length === 0 ? (
            <EmptyState
              icon={<Receipt size={28} />}
              title="Aucun paiement pour le moment"
              description="Vos transactions apparaîtront ici dès que vous souscrirez à un abonnement."
            />
          ) : (
            <div className="space-y-2">
              {payments.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-bg-elevated border border-white/5 hover:border-white/10 transition"
                >
                  <div className="w-10 h-10 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
                    <CreditCard size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">Abonnement {planLabel(p.plan)}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(p.created_at)} · {p.method}</p>
                  </div>
                  <div className="flex sm:block items-center gap-2">
                    <Badge className={statusColor(p.status)}>{statusLabel(p.status)}</Badge>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-white">{formatMoney(p.amount, p.currency)}</div>
                  </div>
                  {p.status === 'succeeded' && (
                    <button
                      onClick={() => downloadInvoice(p)}
                      className="text-slate-400 hover:text-brand-primary transition"
                      title="Télécharger la facture"
                      aria-label={`Télécharger la facture de ${planLabel(p.plan)}`}
                    >
                      <Download size={16} />
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </DashboardShell>
  );
}
