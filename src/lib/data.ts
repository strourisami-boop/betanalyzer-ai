import { supabase } from '@/lib/supabase';
import { generateCoupon, computeCouponStats } from '@/lib/ai';
import { PLAN_CONFIGS } from '@/types';
import type { Coupon, Payment, Subscription, AppNotification, AiLog, CouponInput, Plan } from '@/types';

export async function fetchCoupons(): Promise<Coupon[]> {
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Coupon[];
}

export async function deleteCoupon(id: string): Promise<void> {
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw error;
}

export async function saveCouponFromInput(
  input: CouponInput,
  name: string
): Promise<Coupon> {
  const picks = generateCoupon(input);
  const stats = computeCouponStats(picks);
  const { data, error } = await supabase
    .from('coupons')
    .insert({
      name,
      total_odds: stats.totalOdds,
      probability: stats.probability,
      confidence: stats.confidence,
      risk_level: input.riskLevel,
      matches: picks,
      status: 'active',
    })
    .select()
    .single();
  if (error) throw error;
  return data as Coupon;
}

export async function fetchPayments(): Promise<Payment[]> {
  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Payment[];
}

export async function fetchSubscription(): Promise<Subscription | null> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as Subscription | null;
}

export async function fetchNotifications(): Promise<AppNotification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as AppNotification[];
}

export async function markNotificationRead(id: string): Promise<void> {
  const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id);
  if (error) throw error;
}

export async function saveAiLog(
  log: Omit<AiLog, 'id' | 'user_id' | 'created_at'>
): Promise<void> {
  const { error } = await supabase.from('ai_logs').insert(log);
  if (error) {
    // non-critical
  }
}

export async function countThisMonth(table: 'coupons' | 'ai_logs'): Promise<number> {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  const { count, error } = await supabase
    .from(table)
    .select('*', { count: 'exact', head: true })
    .gte('created_at', start.toISOString());
  if (error) throw error;
  return count ?? 0;
}

export async function countToday(table: 'coupons' | 'ai_logs'): Promise<number> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const { count, error } = await supabase
    .from(table)
    .select('*', { count: 'exact', head: true })
    .gte('created_at', start.toISOString());
  if (error) throw error;
  return count ?? 0;
}

export async function checkAnalysisLimit(plan: Plan): Promise<{ allowed: boolean; remaining: number | string }> {
  if (PLAN_CONFIGS[plan].analysesLimit === Infinity) return { allowed: true, remaining: '∞' };
  const used = await countThisMonth('ai_logs');
  const limit = PLAN_CONFIGS[plan].analysesLimit;
  const remaining = Math.max(0, limit - used);
  return { allowed: remaining > 0, remaining };
}

export async function checkCouponLimit(plan: Plan): Promise<{ allowed: boolean; remaining: number | string }> {
  if (PLAN_CONFIGS[plan].couponsLimit === Infinity) return { allowed: true, remaining: '∞' };
  const used = await countToday('coupons');
  const limit = PLAN_CONFIGS[plan].couponsLimit;
  const remaining = Math.max(0, limit - used);
  return { allowed: remaining > 0, remaining };
}

export async function updateProfile(
  profileId: string,
  updates: { full_name?: string; country?: string; favorite_sport?: string }
): Promise<void> {
  const { error } = await supabase.from('profiles').update(updates).eq('id', profileId);
  if (error) throw error;
}
