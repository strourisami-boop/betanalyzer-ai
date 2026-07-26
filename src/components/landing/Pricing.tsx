import { motion } from 'framer-motion';
import { Check, Star, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PLAN_CONFIGS } from '@/types';
import { formatMoney } from '@/lib/utils';
import { LinkButton } from '@/components/ui/Button';

const ICONS = { free: Star, premium: Check, vip: Crown };

export function Pricing() {
  const plans = Object.values(PLAN_CONFIGS);

  return (
    <section id="pricing" className="py-24">
      <div className="section-padding">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-sm font-semibold text-brand-secondary uppercase tracking-wider"
          >
            Tarifs
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-bold font-display text-white mt-3 mb-4"
          >
            Des plans pour chaque parieur
          </motion.h2>
          <p className="text-slate-400">
            Commencez gratuitement, passez à Premium pour des analyses illimitées ou choisissez VIP pour la confiance maximale.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, i) => {
            const Icon = ICONS[plan.id];
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative card p-8 flex flex-col ${
                  plan.highlight ? 'border-brand-primary/40 shadow-glow' : ''
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-brand-gradient text-white text-xs font-semibold">
                    Le plus populaire
                  </div>
                )}
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    plan.highlight ? 'bg-brand-primary/20 text-brand-primary' : 'bg-white/5 text-slate-300'
                  }`}>
                    <Icon size={20} />
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">{plan.name}</h3>
                </div>

                <div className="mb-6">
                  <span className="text-4xl font-bold font-display text-white">
                    {plan.price === 0 ? '0' : formatMoney(plan.price, plan.currency)}
                  </span>
                  {plan.price > 0 && <span className="text-sm text-slate-500"> /mois</span>}
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <Check size={16} className="text-brand-secondary mt-0.5 shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <LinkButton
                  to="/register"
                  variant={plan.highlight ? 'primary' : 'ghost'}
                  size="md"
                  className="w-full"
                >
                  {plan.price === 0 ? 'Commencer gratuitement' : `Choisir ${plan.name}`}
                </LinkButton>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
