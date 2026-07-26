import { LegalPage } from '@/pages/legal/LegalPage';

const sections = [
  {
    heading: '1. Acceptation des conditions',
    body: "En accédant et en utilisant BetAnalyzer AI, vous acceptez les présentes conditions générales d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser le service.",
  },
  {
    heading: '2. Description du service',
    body: "BetAnalyzer AI est un outil d'analyse de matchs de football propulsé par l'intelligence artificielle. Le service fournit des prédictions, des analyses statistiques et des générateurs de coupons de paris. Les prédictions sont fournies à titre indicatif et ne constituent pas un conseil financier ou de paris.",
  },
  {
    heading: '3. Joueurs mineurs',
    body: "BetAnalyzer AI est strictement réservé aux personnes majeures (+18 ans). En utilisant le service, vous confirmez avoir l'âge légal dans votre juridiction.",
  },
  {
    heading: '4. Limitation de responsabilité',
    body: "BetAnalyzer AI ne garantit pas l'exactitude des prédictions. Les paris sportifs comportent des risques financiers. Vous êtes seul responsable de vos décisions de paris. BetAnalyzer AI ne saurait être tenu responsable de pertes financières résultant de l'utilisation du service.",
  },
  {
    heading: '5. Paiements et abonnements',
    body: "Les paiements sont traités par FedaPay. Les abonnements sont valables 30 jours. Aucun remboursement n'est accordé après l'activation d'un abonnement, sauf en cas de dysfonctionnement technique majeur du service.",
  },
  {
    heading: '6. Jouer de manière responsable',
    body: "Les paris sportifs peuvent être addictifs. Pariez uniquement ce que vous pouvez vous permettre de perdre. Si vous pensez avoir un problème de jeu, contactez Joueurs Info Service au 09 74 75 13 13 (appel non surtaxé) ou visitez www.joueurs-info-service.fr.",
  },
  {
    heading: '7. Modifications du service',
    body: "BetAnalyzer AI se réserve le droit de modifier, suspendre ou interrompre le service à tout moment, avec ou sans préavis.",
  },
  {
    heading: '8. Loi applicable',
    body: "Les présentes conditions sont régies par le droit applicable dans le pays où le service est exploité. En cas de litige, les tribunaux compétents seront seuls compétents.",
  },
];

export function CGUPage() {
  return <LegalPage title="Conditions d'utilisation" sections={sections} />;
}
