import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

const COLS = [
  {
    title: 'Produit',
    links: [
      { label: 'Fonctionnalités', href: '#features' },
      { label: 'Tarifs', href: '#pricing' },
      { label: 'FAQ', href: '#faq' },
      { label: 'Témoignages', href: '#testimonials' },
    ],
  },
  {
    title: 'Compte',
    links: [
      { label: 'Connexion', href: '/login' },
      { label: 'Créer un compte', href: '/register' },
      { label: 'Mot de passe oublié', href: '/forgot-password' },
    ],
  },
  {
    title: 'Légal',
    links: [
      { label: 'Conditions d\'utilisation', href: '/cgu' },
      { label: 'Confidentialité', href: '/confidentialite' },
      { label: 'Mentions légales', href: '/mentions-legales' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 py-12 mt-12">
      <div className="section-padding">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-10">
          <div className="lg:col-span-2">
            <Logo />
            <p className="text-sm text-slate-400 mt-4 max-w-xs">
              Assistant intelligent de paris sportifs propulsé par l'IA. Analysez, prédisez et pariez en confiance.
            </p>
            <div className="flex gap-3 mt-5">
              <a
                href="mailto:contact@betanalyzer.ai"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition"
                aria-label="Nous contacter par email"
              >
                <Mail size={16} />
              </a>
            </div>
          </div>
          {COLS.map((col) => (
            <div key={col.title}>
              <h4 className="font-display font-semibold text-white text-sm mb-3">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.href} className="text-sm text-slate-400 hover:text-white transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} BetAnalyzer AI. Tous droits réservés. Jouez de manière responsable. +18.
          </p>
          <p className="text-xs text-slate-500">
            Les paris comportent des risques. Aucune prédiction n'est garantie.
          </p>
        </div>
      </div>
    </footer>
  );
}
