import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Brain, Ticket, History, CreditCard,
  Settings, User, LogOut, X, Crown, Shield,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useAuth } from '@/context/AuthContext';
import { cn, planLabel } from '@/lib/utils';
import type { ReactNode } from 'react';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { to: '/app/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/app/analyse', label: 'Analyse IA', icon: Brain },
  { to: '/app/coupons', label: 'Coupons IA', icon: Ticket },
  { to: '/app/historique', label: 'Historique', icon: History },
  { to: '/app/abonnement', label: 'Abonnement', icon: Crown },
  { to: '/app/paiements', label: 'Paiements', icon: CreditCard },
  { to: '/app/profil', label: 'Profil', icon: User },
  { to: '/app/parametres', label: 'Paramètres', icon: Settings },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isAdmin = profile?.role === 'admin';

  const items = isAdmin
    ? [...NAV_ITEMS, { to: '/app/admin', label: 'Admin', icon: Shield }]
    : NAV_ITEMS;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 h-screen w-72 bg-bg-card border-r border-white/10 z-50 flex flex-col transition-transform duration-300',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10">
          <Logo size="sm" to="/app/dashboard" />
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all',
                  isActive
                    ? 'bg-brand-primary/15 text-brand-primary border border-brand-primary/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                )
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <div className="card p-3 mb-2 bg-bg-elevated">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-brand-gradient flex items-center justify-center text-white font-semibold text-sm shrink-0">
                {profile?.full_name?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{profile?.full_name || 'Utilisateur'}</p>
                <p className="text-xs text-slate-500">Plan {planLabel(profile?.plan ?? 'free')}</p>
              </div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-brand-danger hover:bg-brand-danger/10 transition-all"
          >
            <LogOut size={18} />
            Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
}

export function DashboardLayout({ children }: { children: ReactNode }) {
  return <div className="flex min-h-screen">{children}</div>;
}
