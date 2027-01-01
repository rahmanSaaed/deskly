import { createClient } from '@supabase/supabase-js';
import { createApp } from './app';
import { createSupabaseAuthLookup } from './auth/auth-lookup';
import { loadEnv } from './env';

const env = loadEnv();

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

createApp({ auth: createSupabaseAuthLookup(supabase), webOrigin: env.WEB_ORIGIN }).listen(
  env.PORT,
  () => {
    console.log(`Deskly API listening on http://localhost:${env.PORT}`);
  },
);
