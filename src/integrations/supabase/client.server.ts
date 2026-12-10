// Client Supabase serveur avec la clé service_role : contourne la RLS.
// À n'utiliser que dans des fonctions serveur, jamais dans du code client.
// Chargement : const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';
import { supabaseFetch } from './fetch';
import { supabaseUrl, supabaseServiceRoleKey } from '@/lib/env';

function createSupabaseAdminClient() {
  const SUPABASE_URL = supabaseUrl();
  const SUPABASE_SERVICE_ROLE_KEY = supabaseServiceRoleKey();

  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    const missing = [
      ...(!SUPABASE_URL ? ['SUPABASE_URL'] : []),
      ...(!SUPABASE_SERVICE_ROLE_KEY ? ['SUPABASE_SERVICE_ROLE_KEY'] : []),
    ];
    const message = `Variable(s) d'environnement Supabase manquante(s) : ${missing.join(', ')}.`;
    console.error(`[Supabase] ${message}`);
    throw new Error(message);
  }

  return createClient<Database>(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    global: { fetch: supabaseFetch(SUPABASE_SERVICE_ROLE_KEY) },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

let _supabaseAdmin: ReturnType<typeof createSupabaseAdminClient> | undefined;

export const supabaseAdmin = new Proxy({} as ReturnType<typeof createSupabaseAdminClient>, {
  get(_, prop, receiver) {
    if (!_supabaseAdmin) _supabaseAdmin = createSupabaseAdminClient();
    return Reflect.get(_supabaseAdmin, prop, receiver);
  },
});
