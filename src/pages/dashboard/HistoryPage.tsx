import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  History, Search, Trash2, FileDown, Ticket, Filter, X, AlertTriangle,
} from 'lucide-react';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { fetchCoupons, deleteCoupon } from '@/lib/data';
import { couponToPdfText } from '@/lib/ai';
import type { Coupon, RiskLevel } from '@/types';
import {
  riskColor, riskLabel, confidenceBg, statusColor, statusLabel,
  formatDateTime, cn, downloadFile,
} from '@/lib/utils';

type RiskFilter = 'all' | RiskLevel;
type StatusFilter = 'all' | 'active' | 'won' | 'lost';

export function HistoryPage() {
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchCoupons();
      setCoupons(data);
    } catch {
      toast('Erreur lors du chargement', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return coupons.filter((c) => {
      if (riskFilter !== 'all' && c.risk_level !== riskFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const inName = c.name.toLowerCase().includes(q);
        const inMatches = c.matches.some((m) =>
          m.homeTeam.toLowerCase().includes(q) ||
          m.awayTeam.toLowerCase().includes(q) ||
          m.competition.toLowerCase().includes(q)
        );
        if (!inName && !inMatches) return false;
      }
      return true;
    });
  }, [coupons, search, riskFilter, statusFilter]);

  const handleDelete = async (id: string) => {
    try {
      await deleteCoupon(id);
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      toast('Coupon supprimé', 'success');
    } catch {
      toast('Erreur lors de la suppression', 'error');
    } finally {
      setConfirmDelete(null);
    }
  };

  const handleExport = (coupon: Coupon) => {
    const text = couponToPdfText(coupon);
    downloadFile(text, `coupon-${coupon.id.slice(0, 8)}.txt`, 'text/plain');
    toast('Coupon exporté', 'success');
  };

  const hasFilters = search || riskFilter !== 'all' || statusFilter !== 'all';

  return (
    <DashboardShell>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <History size={20} className="text-brand-info" />
          <span className="text-sm text-brand-info font-medium">Historique</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">Historique des coupons</h1>
        <p className="text-slate-400 mt-2">
          Recherchez, filtrez, supprimez et exportez vos coupons générés.
        </p>
      </div>

      <Card className="p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, équipe, compétition..."
              className="input pl-10"
            />
          </div>
          <div className="flex gap-2">
            <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value as RiskFilter)} className="input min-w-[120px]">
              <option value="all" className="bg-bg-card">Tout risque</option>
              <option value="safe" className="bg-bg-card">Sûr</option>
              <option value="medium" className="bg-bg-card">Medium</option>
              <option value="high" className="bg-bg-card">Élevé</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)} className="input min-w-[120px]">
              <option value="all" className="bg-bg-card">Tout statut</option>
              <option value="active" className="bg-bg-card">Actif</option>
              <option value="won" className="bg-bg-card">Gagné</option>
              <option value="lost" className="bg-bg-card">Perdu</option>
            </select>
            {hasFilters && (
              <Button
                variant="ghost"
                size="md"
                onClick={() => { setSearch(''); setRiskFilter('all'); setStatusFilter('all'); }}
              >
                <X size={14} /> Effacer
              </Button>
            )}
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12">
          <EmptyState
            icon={<Ticket size={28} />}
            title={hasFilters ? 'Aucun coupon ne correspond aux filtres' : 'Aucun coupon dans l\'historique'}
            description={hasFilters ? 'Essayez de modifier vos critères de recherche.' : 'Générez votre premier coupon pour le voir apparaître ici.'}
            action={hasFilters
              ? <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setRiskFilter('all'); setStatusFilter('all'); }}><Filter size={14} /> Réinitialiser</Button>
              : undefined}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((coupon, i) => (
            <motion.div
              key={coupon.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card hover className="overflow-hidden">
                <button
                  onClick={() => setExpanded(expanded === coupon.id ? null : coupon.id)}
                  className="w-full flex items-center gap-4 p-4 text-left"
                  aria-expanded={expanded === coupon.id}
                >
                  <div className="w-10 h-10 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
                    <Ticket size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{coupon.name}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(coupon.created_at)} · {coupon.matches.length} matchs</p>
                  </div>
                  <div className="hidden sm:flex items-center gap-2">
                    <Badge className={riskColor(coupon.risk_level)}>{riskLabel(coupon.risk_level)}</Badge>
                    <Badge className={statusColor(coupon.status)}>{statusLabel(coupon.status)}</Badge>
                    <Badge className={confidenceBg(coupon.confidence)}>{coupon.confidence}%</Badge>
                  </div>
                  <div className="flex sm:hidden items-center gap-1.5">
                    <Badge className={riskColor(coupon.risk_level)}>{riskLabel(coupon.risk_level).slice(0, 1)}</Badge>
                    <Badge className={confidenceBg(coupon.confidence)}>{coupon.confidence}%</Badge>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-bold text-white">{coupon.total_odds}</div>
                    <div className="text-xs text-slate-500">cote</div>
                  </div>
                </button>

                {expanded === coupon.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="border-t border-white/10"
                  >
                    <CardBody className="pt-4 space-y-2">
                      {coupon.matches.map((m, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-bg-elevated text-sm">
                          <span className="text-xs text-slate-500 w-6">{idx + 1}.</span>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-white truncate">{m.homeTeam} vs {m.awayTeam}</p>
                            <p className="text-xs text-slate-500">{m.competition} · {m.market} · {m.prediction}</p>
                          </div>
                          <Badge className={confidenceBg(m.confidence)}>{m.confidence}%</Badge>
                          <span className="font-bold text-white">{m.odds}</span>
                        </div>
                      ))}
                      <div className="flex gap-2 pt-3">
                        <Button variant="ghost" size="sm" onClick={() => handleExport(coupon)}>
                          <FileDown size={14} /> Exporter
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => setConfirmDelete(coupon.id)}>
                          <Trash2 size={14} /> Supprimer
                        </Button>
                      </div>
                    </CardBody>
                  </motion.div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setConfirmDelete(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="card p-6 max-w-sm w-full"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-brand-danger/10 text-brand-danger flex items-center justify-center">
                <AlertTriangle size={20} />
              </div>
              <h3 id="delete-confirm-title" className="font-display text-lg font-bold text-white">Supprimer ce coupon ?</h3>
            </div>
            <p className="text-sm text-slate-400 mb-6">Cette action est irréversible. Le coupon sera définitivement supprimé.</p>
            <div className="flex gap-2">
              <Button variant="ghost" className="flex-1" onClick={() => setConfirmDelete(null)}>Annuler</Button>
              <Button variant="danger" className="flex-1" onClick={() => handleDelete(confirmDelete)}>
                <Trash2 size={14} /> Supprimer
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </DashboardShell>
  );
}
