import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ size = 'md', to = '/' }: { size?: 'sm' | 'md' | 'lg'; to?: string }) {
  const sizes = {
    sm: { box: 'w-8 h-8', icon: 16, text: 'text-base' },
    md: { box: 'w-10 h-10', icon: 20, text: 'text-xl' },
    lg: { box: 'w-12 h-12', icon: 24, text: 'text-2xl' },
  };
  const s = sizes[size];
  return (
    <Link to={to} className="flex items-center gap-2.5 group">
      <div className={cn('relative rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center shadow-glow transition-transform group-hover:scale-105', s.box)}>
        <TrendingUp size={s.icon} className="text-white" strokeWidth={2.5} />
      </div>
      <span className={cn('font-display font-bold text-white tracking-tight', s.text)}>
        BetAnalyzer<span className="text-brand-secondary"> AI</span>
      </span>
    </Link>
  );
}
