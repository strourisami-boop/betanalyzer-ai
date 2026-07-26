/**
 * FedaPay Payment Service — Frontend integration.
 *
 * All payment operations go through the fedapay-payment edge function which:
 *   - Validates plan prices server-side (client cannot set amount)
 *   - Creates FedaPay transactions with server-side secret key
 *   - Verifies payments and activates subscriptions atomically via RPC
 *   - Records audit events in the payment_events table
 *
 * The frontend never sees the FedaPay secret key and cannot self-activate
 * subscriptions — the database trigger requires a valid succeeded payment.
 *
 * Flow:
 *   1. initiatePayment() → edge function creates payment + FedaPay transaction
 *   2. If checkout_url returned → redirect user to FedaPay checkout
 *   3. User pays → FedaPay redirects back + sends webhook
 *   4. verifyPayment() → edge function checks FedaPay status, activates if approved
 */

import { supabase } from '@/lib/supabase';
import { PLAN_CONFIGS } from '@/types';
import type { Plan, Payment, PaymentMethod, PaymentStatus } from '@/types';

const EDGE_FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/fedapay-payment`;
export const IS_TEST_MODE = (import.meta.env.VITE_PAYMENT_MODE ?? 'sandbox') !== 'production';

export interface PaymentInitResult {
  paymentId: string;
  transactionId: string | null;
  token: string;
  paymentUrl: string | null;
  status: PaymentStatus;
}

export interface PaymentVerifyResult {
  status: PaymentStatus;
  fedaPayStatus: string;
  transactionId: string;
  verified: boolean;
}

export interface FedaPayStatus {
  configured: boolean;
  message: string;
}

async function callEdgeFunction(action: string, payload: Record<string, unknown>): Promise<Record<string, unknown>> {
  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) {
    throw new Error('Vous devez être connecté pour effectuer cette action.');
  }
  const response = await fetch(EDGE_FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      Apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
    },
    body: JSON.stringify({ action, ...payload }),
  });

  if (!response.ok) {
    let message = 'Erreur lors du traitement du paiement.';
    try {
      const errData = await response.json();
      message = (errData.error as string) || message;
    } catch {
      // keep generic message
    }
    throw new Error(message);
  }

  return response.json();
}

export async function initiatePayment(
  plan: Plan,
  method: PaymentMethod
): Promise<PaymentInitResult> {
  const reference = generateReference(plan);
  const { data: authData } = await supabase.auth.getUser();
  const user = authData?.user;
  const userEmail = user?.email ?? '';
  const userFullName = (user?.user_metadata?.full_name as string) ?? '';

  const result = await callEdgeFunction('init', {
    plan,
    method: method.id,
    callback_url: `${window.location.origin}/app/payments?status=success&ref=${reference}`,
    customer_firstname: userFullName.split(' ')[0] || '',
    customer_lastname: userFullName.split(' ').slice(1).join(' ') || '',
    customer_email: userEmail,
  });

  const paymentId = (result.payment_id as string) || '';
  const transactionId = (result.transaction_id as string) || null;
  const checkoutUrl = (result.checkout_url as string) || null;

  return {
    paymentId,
    transactionId,
    token: reference,
    paymentUrl: checkoutUrl,
    status: checkoutUrl ? 'pending' : 'succeeded',
  };
}

export async function verifyPayment(
  paymentId: string,
  reference: string
): Promise<PaymentVerifyResult> {
  const result = await callEdgeFunction('verify', { payment_id: paymentId });
  const internalStatus = (result.status as PaymentStatus) ?? 'pending';
  const fedaPayStatus = (result.fedaPay_status as string) ?? 'pending';
  const transactionId = (result.transaction_id as string) ?? reference;

  return {
    status: internalStatus,
    fedaPayStatus,
    transactionId,
    verified: internalStatus === 'succeeded',
  };
}

export async function startSubscriptionPayment(
  plan: Plan,
  method: PaymentMethod
): Promise<PaymentInitResult> {
  if (plan === 'free') {
    throw new Error('Le plan gratuit ne nécessite pas de paiement.');
  }
  return initiatePayment(plan, method);
}

export async function verifyAndActivate(
  paymentId: string,
  reference: string,
  _plan: Plan
): Promise<{ payment: Payment; activated: boolean; status: PaymentStatus }> {
  const verification = await verifyPayment(paymentId, reference);

  const { data: payment, error } = await supabase
    .from('payments')
    .select('*')
    .eq('id', paymentId)
    .maybeSingle();

  if (error || !payment) throw new Error('Paiement introuvable.');

  const payRecord = payment as Payment;
  const activated = verification.verified && verification.status === 'succeeded';

  return { payment: payRecord, activated, status: verification.status };
}

export async function processPaymentSubscription(
  plan: Plan,
  method: PaymentMethod
): Promise<{ payment: Payment; subscription: boolean; redirectUrl: string | null }> {
  const init = await startSubscriptionPayment(plan, method);

  if (init.paymentUrl) {
    return {
      payment: await fetchPayment(init.paymentId),
      subscription: false,
      redirectUrl: init.paymentUrl,
    };
  }

  const result = await verifyAndActivate(init.paymentId, init.token, plan);
  return {
    payment: result.payment,
    subscription: result.activated,
    redirectUrl: null,
  };
}

async function fetchPayment(paymentId: string): Promise<Payment> {
  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .eq('id', paymentId)
    .maybeSingle();
  if (error || !data) throw new Error('Paiement introuvable.');
  return data as Payment;
}

export function redirectToFedaPay(checkoutUrl: string): void {
  try {
    const parsed = new URL(checkoutUrl);
    if (!parsed.hostname.endsWith('fedapay.com')) {
      throw new Error('URL de paiement invalide');
    }
    window.location.href = checkoutUrl;
  } catch {
    throw new Error('URL de paiement invalide');
  }
}

export async function checkFedaPayStatus(): Promise<FedaPayStatus> {
  try {
    const result = await callEdgeFunction('status', {});
    return {
      configured: Boolean(result.configured),
      message: result.environment === 'production'
        ? 'FedaPay production mode actif.'
        : 'FedaPay sandbox mode actif.',
    };
  } catch {
    return { configured: false, message: 'Service de paiement indisponible.' };
  }
}

function generateReference(plan: Plan): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `BA${plan.toUpperCase().slice(0, 3)}${ts}${rand}`;
}

export function downloadInvoice(payment: Payment): void {
  const html = `
<!DOCTYPE html><html><head><meta charset="utf-8"><title>Facture ${payment.id.slice(0, 8)}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 600px; margin: 40px auto; padding: 20px; color: #1a1a1a; }
  h1 { color: #2563EB; } .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
  .total { font-size: 1.3em; font-weight: bold; margin-top: 20px; }
</style></head><body>
  <h1>BetAnalyzer AI</h1>
  <p>Facture N° ${payment.id.slice(0, 8).toUpperCase()}</p>
  <p>Date: ${new Date(payment.created_at).toLocaleString('fr-FR')}</p>
  <hr>
  <div class="row"><span>Abonnement</span><span>${payment.plan.toUpperCase()}</span></div>
  <div class="row"><span>Méthode de paiement</span><span>${payment.method}</span></div>
  <div class="row"><span>Statut</span><span>${payment.status}</span></div>
  <div class="total row"><span>Total</span><span>${payment.amount.toLocaleString('fr-FR')} ${payment.currency}</span></div>
  <p style="margin-top:40px;color:#888;font-size:12px">BetAnalyzer AI - Jouez de manière responsable. +18.</p>
</body></html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `facture-${payment.id.slice(0, 8)}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
