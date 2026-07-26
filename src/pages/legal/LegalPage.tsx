import { motion } from 'framer-motion';
import { Logo } from '@/components/ui/Logo';
import { Shield } from 'lucide-react';

export function LegalPage({ title, sections }: { title: string; sections: { heading: string; body: string }[] }) {
  return (
    <div className="min-h-screen bg-bg-base text-white">
      <header className="border-b border-white/10">
        <div className="max-w-3xl mx-auto px-6 py-6 flex items-center gap-3">
          <Logo size="sm" />
          <span className="text-slate-400 text-sm">/ {title}</span>
        </div>
      </header>
      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto px-6 py-12"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <Shield size={20} />
          </div>
          <h1 className="text-3xl font-bold font-display">{title}</h1>
        </div>
        <div className="space-y-8">
          {sections.map((s, i) => (
            <section key={i}>
              <h2 className="text-xl font-semibold text-white mb-3">{s.heading}</h2>
              <p className="text-slate-400 leading-relaxed whitespace-pre-line">{s.body}</p>
            </section>
          ))}
        </div>
        <p className="mt-12 text-sm text-slate-600">Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}</p>
      </motion.main>
    </div>
  );
}
