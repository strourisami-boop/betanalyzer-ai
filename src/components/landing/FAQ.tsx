import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'Comment fonctionne l\'analyse IA de BetAnalyzer AI ?',
    a: "Notre moteur d'IA examine plus de 15 facteurs pour chaque match : forme récente, confrontations directes, avantage domicile, performance extérieure, buts marqués/encaissés, xG, xA, possession, corners, tirs, clean sheets, blessures, suspensions, motivation, classement et météo. Chaque prédiction inclut un pourcentage de confiance et un raisonnement détaillé.",
  },
  {
    q: 'Quels marchés de paris sont couverts ?',
    a: 'Vainqueur, Double Chance, Over 1.5, Over 2.5, Over 3.5, BTTS (les deux équipes marquent) et prédiction de score exact. Chaque recommandation affiche sa probabilité, sa cote et son niveau de confiance.',
  },
  {
    q: 'Puis-je générer des coupons automatiquement ?',
    a: 'Oui. Le générateur de coupons crée des coupons selon votre cote souhaitée, votre niveau de risque (Sûr, Medium, Élevé) et le nombre maximum de matchs. La cote totale, la probabilité et la confiance sont calculées automatiquement.',
  },
  {
    q: 'Quelles méthodes de paiement sont acceptées ?',
    a: 'FedaPay — Mobile Money (Orange, MTN, Moov, Wave) et cartes bancaires (Visa, Mastercard). Des factures sont générées automatiquement et un historique des paiements est disponible.',
  },
  {
    q: 'Mes données sont-elles sécurisées ?',
    a: 'Absolument. Toutes les données sont protégées par Row Level Security au niveau de la base de données. Chaque utilisateur ne peut accéder qu\'à ses propres données. Les routes sont protégées et l\'accès est basé sur les rôles (utilisateur, premium, VIP, admin).',
  },
  {
    q: 'Puis-je annuler mon abonnement ?',
    a: 'Oui, à tout moment depuis la page Abonnement. Votre plan reste actif jusqu\'à la fin de la période payée.',
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24">
      <div className="section-padding max-w-3xl">
        <div className="text-center mb-16">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-sm font-semibold text-brand-secondary uppercase tracking-wider"
          >
            FAQ
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-bold font-display text-white mt-3"
          >
            Questions fréquentes
          </motion.h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="card overflow-hidden"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left"
                aria-expanded={open === i}
              >
                <span className="font-display font-semibold text-white text-sm sm:text-base">{faq.q}</span>
                <ChevronDown
                  size={20}
                  className={`text-slate-400 shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-sm text-slate-400 leading-relaxed" role="region">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
