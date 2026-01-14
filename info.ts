// Centraliza credenciais do Supabase via variáveis de ambiente (Vercel / local)
// Crie um arquivo .env.local (não commitar) usando o .env.example como base.

export const supabaseUrl: string = import.meta.env.VITE_SUPABASE_URL;
export const publicAnonKey: string = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Utilitário: extrai o projectId a partir da URL (https://<projectId>.supabase.co)
export const projectId: string = (() => {
  const match = supabaseUrl?.match(/https:\/\/([a-z0-9-]+)\.supabase\.co/i);
  return match?.[1] ?? '';
})();
