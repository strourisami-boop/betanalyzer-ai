export type Plan = 'free' | 'premium' | 'vip';
export type Role = 'user' | 'admin';
export type RiskLevel = 'safe' | 'medium' | 'high';
export type SubscriptionStatus = 'active' | 'expired' | 'cancelled';
export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'refunded';
export type CouponStatus = 'active' | 'won' | 'lost' | 'expired';
export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  country: string;
  avatar_url: string | null;
  plan: Plan;
  role: Role;
  favorite_sport: string;
  coupons_remaining: number;
  analysis_count: number;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan: Plan;
  status: SubscriptionStatus;
  started_at: string;
  expires_at: string | null;
  created_at: string;
}

export interface MatchPick {
  competition: string;
  homeTeam: string;
  awayTeam: string;
  prediction: string;
  market: string;
  odds: number;
  confidence: number;
  reasoning: string;
}

export interface Coupon {
  id: string;
  user_id: string;
  name: string;
  total_odds: number;
  probability: number;
  confidence: number;
  risk_level: RiskLevel;
  matches: MatchPick[];
  status: CouponStatus;
  created_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  method: string;
  plan: Plan;
  status: PaymentStatus;
  provider: string;
  transaction_id: string | null;
  invoice_url: string | null;
  created_at: string;
}

export interface AiLog {
  id: string;
  user_id: string;
  match_label: string;
  competition: string;
  prediction: AiPrediction;
  confidence: number;
  risk_level: RiskLevel;
  created_at: string;
}

export interface StatFactor {
  label: string;
  homeValue: string | number;
  awayValue: string | number;
  edge?: 'home' | 'away' | 'neutral';
}

export interface AiPrediction {
  matchLabel: string;
  competition: string;
  homeTeam: string;
  awayTeam: string;
  recommendations: PredictionRecommendation[];
  correctScore: { home: number; away: number };
  confidence: number;
  reasoning: string;
  factors: StatFactor[];
}

export interface PredictionRecommendation {
  market: string;
  pick: string;
  probability: number;
  odds: number;
  confidence: number;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  created_at: string;
}

export interface AnalysisInput {
  homeTeam: string;
  awayTeam: string;
  competition: string;
  desiredOdds: number;
  riskLevel: RiskLevel;
}

export interface CouponInput {
  desiredOdds: number;
  riskLevel: RiskLevel;
  maxMatches: number;
}

export interface PlanConfig {
  id: Plan;
  name: string;
  price: number;
  currency: string;
  analysesLimit: number;
  couponsLimit: number;
  features: string[];
  highlight?: boolean;
}

export const PLAN_CONFIGS: Record<Plan, PlanConfig> = {
  free: {
    id: 'free',
    name: 'Gratuit',
    price: 0,
    currency: 'XOF',
    analysesLimit: 5,
    couponsLimit: 1,
    features: [
      '1 coupon IA par jour',
      '5 analyses IA par mois',
      'Prédictions de base',
      'Niveau de risque standard',
    ],
  },
  premium: {
    id: 'premium',
    name: 'Premium',
    price: 2000,
    currency: 'XOF',
    analysesLimit: Infinity,
    couponsLimit: Infinity,
    features: [
      'Analyses illimitées',
      'Coupons illimités',
      'Tous les marchés de paris',
      'Tous les niveaux de risque',
      'Historique complet',
      'Export PDF',
    ],
    highlight: true,
  },
  vip: {
    id: 'vip',
    name: 'VIP',
    price: 5000,
    currency: 'XOF',
    analysesLimit: Infinity,
    couponsLimit: Infinity,
    features: [
      'Tout le plan Premium',
      'Confiance IA maximale',
      'Priorité sur l\'analyse IA',
      'Analyses approfondies avancées',
      'Support prioritaire',
      'Coupons VIP exclusifs',
    ],
  },
};

export interface PaymentMethod {
  id: string;
  name: string;
  /** FedaPay payment method type: mobile_money or card. */
  fedapayType: 'mobile_money' | 'card';
  region: 'africa' | 'international';
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'mobile_money', name: 'Mobile Money', fedapayType: 'mobile_money', region: 'africa' },
  { id: 'card', name: 'Carte bancaire', fedapayType: 'card', region: 'international' },
];

export const RISK_LEVELS: { value: RiskLevel; label: string; description: string }[] = [
  { value: 'safe', label: 'Sûr', description: 'Faible risque, confiance élevée, cotes ~1.3-1.8' },
  { value: 'medium', label: 'Medium', description: 'Risque modéré, cotes ~1.8-2.8' },
  { value: 'high', label: 'Élevé', description: 'Risque élevé, cotes ~2.8+, gains potentiels importants' },
];
