import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Brain, ShieldCheck, Zap, ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';

export function Hero() {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      <div className="absolute inset-0 bg-hero-radial pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern bg-[size:40px_40px] opacity-30 pointer-events-none [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />

      <div className="section-padding relative">
        <div className="text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-medium text-brand-secondary mb-6"
          >
            <Sparkles size={14} />
            Propulsé par l'Intelligence Artificielle
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold font-display tracking-tight text-white mb-6"
          >
            Analysez les matchs de football
            <br />
            avec une <span className="gradient-text">précision d'IA</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-400 mb-8 max-w-2xl mx-auto"
          >
            BetAnalyzer AI analyse forme récente, confrontations directes, xG, possession, blessures
            et plus encore pour générer des prédictions haute confiance et des coupons de paris intelligents.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <LinkButton to="/register" size="lg">
              Commencer gratuitement
              <ArrowRight size={18} />
            </LinkButton>
            <LinkButton to="/register" variant="ghost" size="lg">
              Créer un compte
            </LinkButton>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-6 mt-12 text-sm text-slate-500"
          >
            <span className="flex items-center gap-2">
              <Brain size={16} className="text-brand-primary" /> IA avancée
            </span>
            <span className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-brand-secondary" /> Données sécurisées
            </span>
            <span className="flex items-center gap-2">
              <Zap size={16} className="text-brand-warning" /> Analyse instantanée
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-16 max-w-4xl mx-auto"
        >
          <div className="card p-6 sm:p-8 bg-bg-elevated/50">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: 'Précision IA', value: '87%', icon: TrendingUp },
                { label: 'Matchs analysés', value: '12K+', icon: Brain },
                { label: 'Coupons générés', value: '45K+', icon: Zap },
                { label: 'Utilisateurs actifs', value: '3.2K', icon: ShieldCheck },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <stat.icon className="w-5 h-5 text-brand-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold font-display text-white">{stat.value}</div>
                  <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
