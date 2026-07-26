import { LegalPage } from '@/pages/legal/LegalPage';

const sections = [
  {
    heading: '1. Éditeur du service',
    body: "BetAnalyzer AI est édité par BetAnalyzer AI. Pour toute question, contactez-nous à contact@betanalyzer.ai.",
  },
  {
    heading: '2. Hébergement',
    body: "Le service est hébergé par Supabase (supabase.com) et déployé via les infrastructures de Bolt (bolt.new). Les données sont stockées dans des centres de données conformes aux normes de sécurité internationales.",
  },
  {
    heading: '3. Propriété intellectuelle',
    body: "BetAnalyzer AI, son design, son code source et ses algorithmes sont la propriété exclusive de leurs auteurs. Toute reproduction, copie ou exploitation non autorisée est interdite.",
  },
  {
    heading: '4. Responsabilité',
    body: "BetAnalyzer AI est un outil d'analyse à titre indicatif. L'éditeur ne saurait être tenu responsable des décisions de paris prises par les utilisateurs ni des pertes financières qui en résulteraient.",
  },
  {
    heading: '5. Contact',
    body: "Email : contact@betanalyzer.ai",
  },
];

export function MentionsPage() {
  return <LegalPage title="Mentions légales" sections={sections} />;
}
