/**
 * AI Analysis Engine — Professional match analysis pipeline.
 * Integrates real sports data when available, falls back to statistical model.
 * Connects to OpenAI via edge function for LLM-based reasoning.
 */

import type {
  AiPrediction,
  AnalysisInput,
  Coupon,
  MatchPick,
  PredictionRecommendation,
  StatFactor,
  RiskLevel,
} from '@/types';
import { supabase } from '@/lib/supabase';
import {
  fetchTeamStats,
  fetchHeadToHead,
  statsToFactors,
  getAvailableMatchList,
  type TeamStats,
  type HeadToHead,
} from '@/services/sportsApi';

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function round(n: number, decimals = 2): number {
  const f = Math.pow(10, decimals);
  return Math.round(n * f) / f;
}

function oddsFromProb(p: number): number {
  return round(clamp(1 / (p / 100), 1.05, 20), 2);
}

function adjustForRisk(prob: number, risk: RiskLevel): number {
  if (risk === 'safe') return clamp(prob + 8, 0, 99);
  if (risk === 'high') return clamp(prob - 12, 5, 99);
  return prob;
}

function adjustForDesiredOdds(odds: number, desired: number): number {
  if (desired <= 1) return odds;
  const factor = clamp(desired / odds, 0.7, 2.2);
  return round(clamp(odds * factor, 1.05, 20), 2);
}

function formToWinPct(form: string): number {
  const map: Record<string, number> = { W: 0.6, D: 0.33, L: 0.07 };
  const scores = form.split('').map((c) => map[c] ?? 0.3);
  return (scores.reduce((a, b) => a + b, 0) / scores.length) * 100;
}

function calculateProbabilities(home: TeamStats, away: TeamStats, h2h?: HeadToHead): {
  homeWin: number;
  draw: number;
  awayWin: number;
  over15: number;
  over25: number;
  over35: number;
  btts: number;
  cornersOver95: number;
} {
  // Base power from team quality
  const homePower = (home.wins * 3 + home.draws) / home.played + (home.goalsFor - home.goalsAgainst) / home.played * 0.1;
  const awayPower = (away.wins * 3 + away.draws) / away.played + (away.goalsFor - away.goalsAgainst) / away.played * 0.1;

  // Home advantage factor
  const homeAdv = 1 + (home.homeRecord.wins / (home.homeRecord.wins + home.homeRecord.draws + home.homeRecord.losses)) * 0.15;
  const awayAdv = 1 + (away.awayRecord.wins / (away.awayRecord.wins + away.awayRecord.draws + away.awayRecord.losses)) * 0.05;

  // Form factor
  const homeForm = formToWinPct(home.form) / 100;
  const awayForm = formToWinPct(away.form) / 100;

  let homeWin = homePower * homeAdv * (0.7 + homeForm * 0.3);
  let awayWin = awayPower * awayAdv * (0.7 + awayForm * 0.3);
  let draw = (homePower + awayPower) * 0.08;

  // H2H adjustment
  if (h2h && h2h.totalMeetings > 0) {
    homeWin *= 1 + (h2h.homeWins / h2h.totalMeetings - 0.33) * 0.2;
    awayWin *= 1 + (h2h.awayWins / h2h.totalMeetings - 0.33) * 0.2;
  }

  const sum = homeWin + draw + awayWin;
  homeWin = (homeWin / sum) * 100;
  draw = (draw / sum) * 100;
  awayWin = (awayWin / sum) * 100;

  // Goals prediction
  const avgGoalsHome = (home.goalsFor + away.goalsAgainst) / (home.played * 2);
  const avgGoalsAway = (away.goalsFor + home.goalsAgainst) / (away.played * 2);
  const expectedTotal = avgGoalsHome + avgGoalsAway;

  const over15 = clamp(50 + expectedTotal * 10, 50, 95);
  const over25 = clamp(30 + expectedTotal * 11, 25, 80);
  const over35 = clamp(12 + expectedTotal * 9, 10, 55);
  const btts = clamp(38 + expectedTotal * 8, 35, 72);
  const cornersOver95 = clamp(45 + (home.cornersPerGame + away.cornersPerGame) * 3, 40, 75);

  return { homeWin, draw, awayWin, over15, over25, over35, btts, cornersOver95 };
}

function buildReasoning(
  home: TeamStats,
  away: TeamStats,
  probs: ReturnType<typeof calculateProbabilities>,
  h2h: HeadToHead | undefined,
  risk: RiskLevel,
  confidence: number
): string {
  const favorite = probs.homeWin >= probs.awayWin ? home.name : away.name;
  const underdog = probs.homeWin >= probs.awayWin ? away.name : home.name;
  const lines: string[] = [];

  lines.push(
    `${favorite} présente un avantage avec ${home.wins}V/${home.draws}N/${home.losses}D contre ${away.wins}V/${away.draws}N/${away.losses}D pour ${underdog}.`
  );

  if (home.form !== away.form) {
    const favForm = probs.homeWin >= probs.awayWin ? home.form : away.form;
    lines.push(`La forme récente de ${favorite} (${favForm}) renforce cette prédiction.`);
  }

  if (home.position < away.position) {
    lines.push(`${home.name} occupe la ${home.position}e place contre la ${away.position}e pour ${away.name}.`);
  }

  if (h2h && h2h.totalMeetings > 0) {
    lines.push(
      `En ${h2h.totalMeetings} confrontations directes: ${h2h.homeWins}V ${h2h.draws}N ${h2h.awayWins}D.`
    );
  }

  const totalGoals = (home.goalsFor + away.goalsFor) / (home.played + away.played);
  if (totalGoals > 2.5) {
    lines.push(`Le potentiel offensif cumulé est élevé (${totalGoals.toFixed(1)} buts/match en moyenne): les marchés Over 2.5 et BTTS sont pertinents.`);
  } else if (totalGoals < 1.8) {
    lines.push(`Le potentiel offensif est modéré: privilégiez Under 2.5 ou Double Chance.`);
  }

  if (home.injuries.length > 0) {
    lines.push(`${home.name} compte ${home.injuries.length} blessure(s): ${home.injuries.join(', ')}.`);
  }
  if (away.injuries.length > 0) {
    lines.push(`${away.name} compte ${away.injuries.length} blessure(s): ${away.injuries.join(', ')}.`);
  }

  lines.push(
    risk === 'safe'
      ? `Niveau "Sûr": sélections à forte probabilité avec marge de sécurité.`
      : risk === 'high'
      ? `Niveau "Élevé": cotes attractives, confiance ajustée à la baisse.`
      : `Niveau "Medium": équilibre entre probabilité et value.`
  );
  lines.push(`Confiance globale de l'IA: ${confidence.toFixed(1)}%.`);

  return lines.join(' ');
}

export async function analyzeMatchWithData(input: AnalysisInput): Promise<AiPrediction> {
  // Fetch real/fallback team stats
  const [homeStats, awayStats, h2h] = await Promise.all([
    fetchTeamStats(input.homeTeam, input.competition),
    fetchTeamStats(input.awayTeam, input.competition),
    fetchHeadToHead(input.homeTeam, input.awayTeam),
  ]);

  const probs = calculateProbabilities(homeStats, awayStats, h2h);
  const factors = statsToFactors(homeStats, awayStats, h2h);

  const homeName = homeStats.name;
  const awayName = awayStats.name;
  const matchLabel = `${homeName} vs ${awayName}`;

  const recommendations: PredictionRecommendation[] = [];

  const winnerPick = probs.homeWin >= probs.awayWin ? `Victoire ${homeName}` : `Victoire ${awayName}`;
  const winnerProb = adjustForRisk(Math.max(probs.homeWin, probs.awayWin), input.riskLevel);
  recommendations.push({
    market: 'Vainqueur',
    pick: winnerPick,
    probability: round(winnerProb, 1),
    odds: adjustForDesiredOdds(oddsFromProb(winnerProb), input.desiredOdds),
    confidence: clamp(winnerProb + 5, 0, 99),
  });

  const dcPick = probs.homeWin >= probs.awayWin ? `1X (ou Nul) ${homeName}` : `X2 (ou Nul) ${awayName}`;
  const dcProb = adjustForRisk(Math.max(probs.homeWin, probs.awayWin) + probs.draw, input.riskLevel);
  recommendations.push({
    market: 'Double Chance',
    pick: dcPick,
    probability: round(dcProb, 1),
    odds: adjustForDesiredOdds(oddsFromProb(dcProb), input.desiredOdds),
    confidence: clamp(dcProb + 3, 0, 99),
  });

  const over15Prob = adjustForRisk(probs.over15, input.riskLevel);
  recommendations.push({
    market: 'Over 1.5', pick: 'Plus de 1.5 buts',
    probability: round(over15Prob, 1),
    odds: adjustForDesiredOdds(oddsFromProb(over15Prob), input.desiredOdds),
    confidence: clamp(over15Prob + 2, 0, 99),
  });

  const over25Prob = adjustForRisk(probs.over25, input.riskLevel);
  recommendations.push({
    market: 'Over 2.5', pick: 'Plus de 2.5 buts',
    probability: round(over25Prob, 1),
    odds: adjustForDesiredOdds(oddsFromProb(over25Prob), input.desiredOdds),
    confidence: clamp(over25Prob, 0, 99),
  });

  const over35Prob = adjustForRisk(probs.over35, input.riskLevel);
  recommendations.push({
    market: 'Over 3.5', pick: 'Plus de 3.5 buts',
    probability: round(over35Prob, 1),
    odds: adjustForDesiredOdds(oddsFromProb(over35Prob), input.desiredOdds),
    confidence: clamp(over35Prob - 5, 0, 99),
  });

  const bttsProb = adjustForRisk(probs.btts, input.riskLevel);
  recommendations.push({
    market: 'BTTS', pick: 'Les deux équipes marquent',
    probability: round(bttsProb, 1),
    odds: adjustForDesiredOdds(oddsFromProb(bttsProb), input.desiredOdds),
    confidence: clamp(bttsProb, 0, 99),
  });

  const cornersProb = adjustForRisk(probs.cornersOver95, input.riskLevel);
  recommendations.push({
    market: 'Corners', pick: 'Plus de 9.5 corners',
    probability: round(cornersProb, 1),
    odds: adjustForDesiredOdds(oddsFromProb(cornersProb), input.desiredOdds),
    confidence: clamp(cornersProb, 0, 99),
  });

  // Correct score prediction from expected goals
  const expHomeGoals = round((homeStats.goalsFor + awayStats.goalsAgainst) / (homeStats.played * 2), 1);
  const expAwayGoals = round((awayStats.goalsFor + homeStats.goalsAgainst) / (awayStats.played * 2), 1);

  const topConfidence = Math.max(...recommendations.map((r) => r.confidence));
  const reasoning = buildReasoning(homeStats, awayStats, probs, h2h, input.riskLevel, topConfidence);

  return {
    matchLabel,
    competition: input.competition,
    homeTeam: homeName,
    awayTeam: awayName,
    recommendations: recommendations.sort((a, b) => b.confidence - a.confidence),
    correctScore: { home: Math.round(expHomeGoals), away: Math.round(expAwayGoals) },
    confidence: round(topConfidence, 1),
    reasoning,
    factors,
  };
}

/**
 * Try OpenAI edge function first, fall back to local data-driven analysis.
 */
export class RateLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RateLimitError';
  }
}

export async function analyzeMatchSmart(input: AnalysisInput): Promise<AiPrediction> {
  // Try edge function (OpenAI) first.
  // On 401/429, surface the error — do NOT silently fall back.
  // On 5xx or fallback flag, use the local data-driven analysis.
  try {
    const remote = await analyzeMatchViaEdge(input);
    if (remote) return remote;
  } catch (err) {
    if (err instanceof RateLimitError) throw err;
    // other errors: fall back below
  }
  return analyzeMatchWithData(input);
}

async function analyzeMatchViaEdge(input: AnalysisInput): Promise<AiPrediction | null> {
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData?.session?.access_token;
    if (!accessToken) return null;

    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-analyze`;
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        Apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
      },
      body: JSON.stringify(input),
    });
    if (response.status === 401) throw new Error('Non autorisé');
    if (response.status === 429) {
      const data = await response.json().catch(() => ({}));
      throw new RateLimitError(data?.error ?? 'Limite d\'analyses atteinte pour aujourd\'hui.');
    }
    if (!response.ok) return null;
    const data = await response.json();
    if (data?.fallback) return null;
    if (!data || !data.matchLabel) return null;
    return data as AiPrediction;
  } catch (err) {
    if (err instanceof RateLimitError) throw err;
    return null;
  }
}

// Legacy synchronous analysis for coupon generation
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function generateCoupon(
  input: { desiredOdds: number; riskLevel: RiskLevel; maxMatches: number }
): MatchPick[] {
  const matches = [...getAvailableMatchList()].sort(() => Math.random() - 0.5);
  const selected = matches.slice(0, Math.min(input.maxMatches, matches.length));

  const picks: MatchPick[] = [];
  let accumulatedOdds = 1;

  for (const m of selected) {
    const stats = getBuiltinSync(m.home, m.away, m.competition);
    const probs = calculateProbabilities(stats.home, stats.away);
    const best = pickBestRecommendation(probs, stats.home.name, stats.away.name, input.riskLevel, input.desiredOdds);

    let pickOdds = best.odds;
    if (accumulatedOdds * pickOdds > input.desiredOdds * 1.4 && input.riskLevel !== 'high') {
      pickOdds = round(clamp(pickOdds * 0.7, 1.05, 10), 2);
    }

    accumulatedOdds *= pickOdds;
    picks.push({
      competition: m.competition,
      homeTeam: stats.home.name,
      awayTeam: stats.away.name,
      prediction: best.pick,
      market: best.market,
      odds: pickOdds,
      confidence: best.confidence,
      reasoning: best.pick,
    });

    if (accumulatedOdds >= input.desiredOdds && picks.length >= 2) break;
  }

  return picks;
}

function getBuiltinSync(homeName: string, awayName: string, league: string): { home: TeamStats; away: TeamStats } {
  const getTeam = (name: string): TeamStats => {
    const seed = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return {
      name, league, position: 5 + (seed % 15), played: 38,
      wins: Math.max(5, 25 - (seed % 15)), draws: 8 + (seed % 6),
      losses: 38 - Math.max(5, 25 - (seed % 15)) - (8 + (seed % 6)),
      goalsFor: Math.max(30, 80 - (seed % 15) * 3), goalsAgainst: Math.max(20, 30 + (seed % 15) * 2),
      cleanSheets: Math.max(5, 20 - (seed % 15)), form: 'WDLDW',
      homeRecord: { wins: 12, draws: 4, losses: 3 }, awayRecord: { wins: 8, draws: 5, losses: 6 },
      xg: Math.max(25, 75 - (seed % 15) * 3), xga: Math.max(25, 35 + (seed % 15) * 2),
      possession: 50 + (seed % 15), shotsPerGame: 13 + (seed % 5),
      shotsOnTargetPerGame: 4.5 + (seed % 3), cornersPerGame: 5 + (seed % 3),
      injuries: [], suspensions: [],
    };
  };
  return { home: getTeam(homeName), away: getTeam(awayName) };
}

function pickBestRecommendation(
  probs: ReturnType<typeof calculateProbabilities>,
  homeName: string,
  awayName: string,
  risk: RiskLevel,
  desiredOdds: number
): { market: string; pick: string; odds: number; confidence: number } {
  const options = [
    { market: 'Vainqueur', pick: probs.homeWin >= probs.awayWin ? `Victoire ${homeName}` : `Victoire ${awayName}`, prob: adjustForRisk(Math.max(probs.homeWin, probs.awayWin), risk) },
    { market: 'Double Chance', pick: probs.homeWin >= probs.awayWin ? `1X ${homeName}` : `X2 ${awayName}`, prob: adjustForRisk(Math.max(probs.homeWin, probs.awayWin) + probs.draw, risk) },
    { market: 'Over 1.5', pick: 'Plus de 1.5 buts', prob: adjustForRisk(probs.over15, risk) },
    { market: 'Over 2.5', pick: 'Plus de 2.5 buts', prob: adjustForRisk(probs.over25, risk) },
    { market: 'BTTS', pick: 'Les deux équipes marquent', prob: adjustForRisk(probs.btts, risk) },
  ];

  if (risk === 'safe') {
    options.sort((a, b) => b.prob - a.prob);
  } else if (risk === 'high') {
    options.sort((a, b) => a.prob - b.prob);
  } else {
    options.sort((a, b) => Math.abs(b.prob - 60) - Math.abs(a.prob - 60));
  }

  const best = options[0];
  return {
    market: best.market,
    pick: best.pick,
    odds: adjustForDesiredOdds(oddsFromProb(best.prob), desiredOdds),
    confidence: clamp(best.prob, 0, 99),
  };
}

export function computeCouponStats(picks: MatchPick[]): {
  totalOdds: number;
  probability: number;
  confidence: number;
} {
  if (picks.length === 0) return { totalOdds: 1, probability: 0, confidence: 0 };
  const totalOdds = picks.reduce((acc, p) => acc * p.odds, 1);
  const probability = picks.reduce((acc, p) => (acc * p.confidence) / 100, 1) * 100;
  const confidence = picks.reduce((acc, p) => acc + p.confidence, 0) / picks.length;
  return {
    totalOdds: round(totalOdds, 2),
    probability: round(probability, 1),
    confidence: round(confidence, 1),
  };
}

export const couponToPdfText = (coupon: Coupon): string => {
  const lines: string[] = [];
  lines.push('BETANALYZER AI — COUPON DE PARIS');
  lines.push('================================');
  lines.push(`Nom: ${coupon.name}`);
  lines.push(`Date: ${new Date(coupon.created_at).toLocaleString('fr-FR')}`);
  lines.push(`Niveau de risque: ${coupon.risk_level}`);
  lines.push(`Cote totale: ${coupon.total_odds}`);
  lines.push(`Probabilité: ${coupon.probability}%`);
  lines.push(`Confiance: ${coupon.confidence}%`);
  lines.push('');
  lines.push('MATCHS:');
  coupon.matches.forEach((m, i) => {
    lines.push(`  ${i + 1}. ${m.competition} — ${m.homeTeam} vs ${m.awayTeam}`);
    lines.push(`     Marché: ${m.market}`);
    lines.push(`     Prédiction: ${m.prediction}`);
    lines.push(`     Cote: ${m.odds} | Confiance: ${m.confidence}%`);
  });
  lines.push('');
  lines.push('Jouez de manière responsable. +18.');
  return lines.join('\n');
};
