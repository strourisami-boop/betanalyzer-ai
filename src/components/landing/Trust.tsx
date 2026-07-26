import { motion } from 'framer-motion';
import { ShieldCheck, Lock, Zap, Globe, Award, Users } from 'lucide-react';

const TRUST_ITEMS = [
  { icon: ShieldCheck, title: 'Données sécurisées', desc: 'Chiffrement RLS au niveau base de données' },
  { icon: Lock, title: 'Authentification robuste', desc: 'Sessions protégées Supabase Auth' },
  { icon: Zap, title: 'Analyse instantanée', desc: 'Résultats en moins de 3 secondes' },
  { icon: Globe, title: 'Paiements Africa + International', desc: 'FedaPay: Mobile Money & cartes' },
  { icon: Award, title: 'Précision IA 87%', desc: 'Plus de 15 facteurs analysés par match' },
  { icon: Users, title: '3 200+ parieurs actifs', desc: 'Communauté grandissante' },
];

export function Trust() {
  return (
    <section className="py-16 border-y border-white/10 bg-bg-card/50">
      <div className="section-padding">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-white">
            La confiance de milliers de parieurs
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {TRUST_ITEMS.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="text-center"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-2 text-brand-secondary">
                <item.icon size={18} />
              </div>
              <p className="text-xs font-semibold text-white">{item.title}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
