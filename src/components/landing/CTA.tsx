import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { LinkButton } from '@/components/ui/Button';

export function CTA() {
  return (
    <section className="py-24">
      <div className="section-padding">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative card p-10 sm:p-16 text-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-hero-radial pointer-events-none" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-medium text-brand-secondary mb-6">
              <Sparkles size={14} />
              Offre de lancement
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-white mb-4">
              Prêt à parier avec l'IA ?
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto mb-8">
              Rejoignez plus de 3 200 parieurs qui utilisent BetAnalyzer AI pour prendre des décisions éclairées.
              Commencez gratuitement, sans carte de crédit.
            </p>
            <LinkButton to="/register" size="lg">
              Créer mon compte gratuit
              <ArrowRight size={18} />
            </LinkButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
