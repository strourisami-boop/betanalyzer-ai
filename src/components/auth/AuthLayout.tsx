import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  footer?: ReactNode;
}

export function AuthLayout({ children, title, subtitle, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Logo />
          <Link to="/" className="text-sm text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors">
            <ArrowLeft size={16} />
            Accueil
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-white mb-2">{title}</h1>
            <p className="text-slate-400 mb-8">{subtitle}</p>
            {children}
            {footer && <div className="mt-6 text-center text-sm text-slate-400">{footer}</div>}
          </motion.div>
        </div>
      </div>

      <div className="hidden lg:flex relative bg-bg-card overflow-hidden">
        <div className="absolute inset-0 bg-hero-radial" />
        <div className="absolute inset-0 bg-grid-pattern bg-[size:40px_40px] opacity-30" />
        <div className="relative flex flex-col justify-center p-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-md"
          >
            <h2 className="text-3xl font-bold font-display text-white mb-4 leading-tight">
              L'IA qui transforme vos paris en décisions éclairées
            </h2>
            <p className="text-slate-400 mb-8">
              Plus de 15 facteurs analysés par match. Des prédictions multi-marchés avec niveau de confiance.
              Des coupons générés automatiquement selon vos préférences.
            </p>
            <div className="space-y-4">
              {[
                { k: '87%', v: 'Précision des prédictions IA' },
                { k: '12K+', v: 'Matchs analysés' },
                { k: '45K+', v: 'Coupons générés' },
              ].map((s) => (
                <div key={s.v} className="flex items-center gap-4">
                  <span className="text-2xl font-bold font-display gradient-text w-20">{s.k}</span>
                  <span className="text-slate-400 text-sm">{s.v}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
