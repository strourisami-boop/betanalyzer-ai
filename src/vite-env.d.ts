/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
  readonly VITE_SPORTS_API_PROVIDER?: 'api-football' | 'sportmonks' | 'thesportsdb';
  readonly VITE_PAYMENT_PROVIDER?: string;
  readonly VITE_PAYMENT_MODE?: 'sandbox' | 'production';
  readonly VITE_FEDAPAY_PUBLIC_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
