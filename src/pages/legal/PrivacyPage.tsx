import { LegalPage } from '@/pages/legal/LegalPage';

const sections = [
  {
    heading: '1. Collecte des données',
    body: "BetAnalyzer AI collecte les données suivantes : adresse email, nom complet, pays, historique d'analyses, historique de paiements et préférences de paramètres. Ces données sont nécessaires au fonctionnement du service.",
  },
  {
    heading: '2. Utilisation des données',
    body: "Vos données sont utilisées pour : fournir le service d'analyse, gérer votre abonnement, traiter les paiements, améliorer nos algorithmes de prédiction et vous envoyer des notifications liées au service.",
  },
  {
    heading: '3. Partage des données',
    body: "Vos données ne sont jamais vendues. Elles peuvent être partagées avec : (a) FedaPay pour le traitement des paiements, (b) OpenAI pour l'analyse des matchs, (c) les autorités légales si requis par la loi. Les données de paiement ne sont pas stockées sur nos serveurs.",
  },
  {
    heading: '4. Sécurité',
    body: "Vos données sont protégées par chiffrement en transit (HTTPS/TLS) et au repos (base de données Supabase). L'accès aux données est contrôlé par des politiques RLS (Row Level Security). Les clés API sont stockées côté serveur uniquement.",
  },
  {
    heading: '5. Vos droits (RGPD)',
    body: "Conformément au RGPD, vous disposez des droits suivants : accès, rectification, effacement, limitation, portabilité et opposition. Pour exercer ces droits, contactez-nous à contact@betanalyzer.ai. Vous pouvez également supprimer votre compte directement depuis les paramètres de l'application.",
  },
  {
    heading: '6. Conservation des données',
    body: "Vos données sont conservées pendant toute la durée de votre utilisation du service. Après suppression de votre compte, toutes vos données sont définitivement effacées dans un délai de 30 jours, à l'exception des enregistrements financiers requis par la loi.",
  },
  {
    heading: '7. Cookies',
    body: "BetAnalyzer AI utilise des cookies essentiels au fonctionnement du service (session d'authentification, préférences). Aucun cookie publicitaire ou de pistage tiers n'est utilisé.",
  },
];

export function PrivacyPage() {
  return <LegalPage title="Politique de confidentialité" sections={sections} />;
}
