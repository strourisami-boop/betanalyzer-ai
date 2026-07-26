import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Compass, ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { LinkButton } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-bg-base">
      <div className="absolute inset-0 bg-hero-radial pointer-events-none" />
      <div className="relative text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex justify-center"
        >
          <Logo size="lg" to="/" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="relative mb-6"
        >
          <h1 className="text-[120px] sm:text-[180px] font-bold font-display gradient-text leading-none">
            404
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-white mb-3">
            Page introuvable
          </h2>
          <p className="text-slate-400 max-w-md mx-auto mb-8">
            La page que vous cherchez n'existe pas ou a été déplacée. Retournons sur le terrain.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <LinkButton to="/" size="lg">
              <Home size={18} /> Accueil
            </LinkButton>
            <LinkButton to="/app/dashboard" variant="ghost" size="lg">
              <Compass size={18} /> Tableau de bord
            </LinkButton>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
