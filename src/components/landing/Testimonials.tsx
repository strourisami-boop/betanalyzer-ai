import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Koffi A.',
    role: 'Abonné Premium',
    country: 'Côte d\'Ivoire',
    rating: 5,
    text: 'BetAnalyzer AI a transformé ma façon de parier. Les analyses sont d\'une précision redoutable et le générateur de coupons me fait gagner un temps fou.',
  },
  {
    name: 'Aminata D.',
    role: 'Abonnée VIP',
    country: 'Sénégal',
    rating: 5,
    text: 'Le plan VIP vaut chaque centime. La confiance IA est au rendez-vous et j\'ai considérablement réduit mes pertes depuis que j\'utilise la plateforme.',
  },
  {
    name: 'Jean-Marc T.',
    role: 'Abonné Premium',
    country: 'Cameroun',
    rating: 5,
    text: 'Interface superbe, analyses détaillées et paiements via Wave ultra simples. L\'export PDF des coupons est un vrai plus.',
  },
  {
    name: 'Fatou B.',
    role: 'Abonnée Premium',
    country: 'Mali',
    rating: 4,
    text: 'Enfin un outil de paris sérieux pour l\'Afrique. Les méthodes de paiement locales comme Orange Money et MTN Money sont parfaites.',
  },
  {
    name: 'Ibrahim O.',
    role: 'Abonné VIP',
    country: 'Nigeria',
    rating: 5,
    text: 'Le niveau de détail des analyses IA est impressionnant. xG, possession, forme récente — tout est pris en compte.',
  },
  {
    name: 'Sandrine M.',
    role: 'Abonnée Premium',
    country: 'France',
    rating: 5,
    text: 'Design magnifique et expérience fluide. Les prédictions de score exact sont étonnamment justes. Je recommande vivement.',
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="py-24">
      <div className="section-padding">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-sm font-semibold text-brand-secondary uppercase tracking-wider"
          >
            Témoignages
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-bold font-display text-white mt-3 mb-4"
          >
            Ils parient plus intelligemment
          </motion.h2>
          <p className="text-slate-400">
            Des milliers de parieurs utilisent BetAnalyzer AI pour prendre de meilleures décisions.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 3) * 0.1 }}
              className="card card-hover p-6 flex flex-col"
            >
              <Quote className="w-8 h-8 text-brand-primary/30 mb-3" />
              <div className="flex gap-1 mb-3">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    size={14}
                    className={idx < t.rating ? 'text-brand-warning fill-brand-warning' : 'text-white/20'}
                  />
                ))}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed flex-1">{t.text}</p>
              <div className="flex items-center gap-3 mt-5 pt-5 border-t border-white/10">
                <div className="w-10 h-10 rounded-full bg-brand-gradient flex items-center justify-center text-white font-semibold text-sm">
                  {t.name[0]}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{t.name}</div>
                  <div className="text-xs text-slate-500">{t.role} · {t.country}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
