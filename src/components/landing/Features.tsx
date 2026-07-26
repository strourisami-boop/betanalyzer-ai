import { motion } from 'framer-motion';
import {
  Brain, ShieldCheck, Zap, BarChart3, Target, TrendingUp,
  Globe, FileText, Bell,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Brain,
    title: 'Analyse IA approfondie',
    desc: "L'IA examine forme récente, confrontations directes, xG, xA, possession, corners, tirs, clean sheets, blessures et motivation.",
    color: 'text-brand-primary',
  },
  {
    icon: Target,
    title: 'Prédictions multi-marchés',
    desc: 'Vainqueur, Double Chance, Over 1.5/2.5/3.5, BTTS et score exact — avec probabilité et niveau de confiance pour chaque marché.',
    color: 'text-brand-secondary',
  },
  {
    icon: Zap,
    title: 'Générateur de coupons',
    desc: 'Générez automatiquement des coupons selon votre cote souhaitée, votre niveau de risque et le nombre maximum de matchs.',
    color: 'text-brand-warning',
  },
  {
    icon: BarChart3,
    title: 'Statistiques avancées',
    desc: 'Visualisez les facteurs clés du match dans un tableau comparatif clair avec avantage domicile/extérieur mis en évidence.',
    color: 'text-brand-info',
  },
  {
    icon: TrendingUp,
    title: 'Niveaux de risque',
    desc: 'Choisissez Sûr, Medium ou Élevé — l\'IA adapte ses sélections et ses cotes à votre tolérance au risque.',
    color: 'text-brand-danger',
  },
  {
    icon: FileText,
    title: 'Historique & Export',
    desc: 'Chaque coupon est sauvegardé. Recherchez, filtrez et exportez vos coupons à tout moment.',
    color: 'text-brand-primary',
  },
  {
    icon: Globe,
    title: 'Paiements multi-méthodes',
    desc: 'FedaPay — Mobile Money (Orange, MTN, Moov, Wave) et cartes bancaires — avec factures automatiques.',
    color: 'text-brand-secondary',
  },
  {
    icon: Bell,
    title: 'Notifications en temps réel',
    desc: 'Recevez des notifications sur vos analyses, vos paiements et l\'expiration de votre abonnement.',
    color: 'text-brand-info',
  },
  {
    icon: ShieldCheck,
    title: 'Sécurité & confidentialité',
    desc: 'Vos données sont protégées par RLS au niveau base de données. Routes sécurisées et accès basé sur les rôles.',
    color: 'text-brand-danger',
  },
];

export function Features() {
  return (
    <section id="features" className="py-24">
      <div className="section-padding">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-sm font-semibold text-brand-secondary uppercase tracking-wider"
          >
            Fonctionnalités
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-bold font-display text-white mt-3 mb-4"
          >
            Tout ce qu'il faut pour parier intelligemment
          </motion.h2>
          <p className="text-slate-400">
            Une suite complète d'outils d'analyse propulsée par l'IA pour transformer vos décisions de paris.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 3) * 0.1 }}
              className="card card-hover p-6 group"
            >
              <div className={`w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 ${f.color} group-hover:scale-110 transition-transform`}>
                <f.icon size={24} />
              </div>
              <h3 className="font-display font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
