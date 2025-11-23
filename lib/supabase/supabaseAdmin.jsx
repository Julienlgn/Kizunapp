import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Debug: vérifier les variables d'environnement
console.log('Environment check:', {
  hasUrl: !!supabaseUrl,
  hasServiceRoleKey: !!supabaseServiceRoleKey,
  serviceRoleKeyLength: supabaseServiceRoleKey?.length || 0,
  serviceRoleKeyPreview: supabaseServiceRoleKey ? `${supabaseServiceRoleKey.substring(0, 20)}...` : 'undefined'
});

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.warn('Missing Supabase environment variables:', {
    url: !!supabaseUrl,
    serviceRoleKey: !!supabaseServiceRoleKey
  });
  console.warn('SUPABASE_SERVICE_ROLE_KEY is required for admin operations. Please add it to .env.local and restart the server.');
} else {
  console.log('Supabase admin client initialized successfully');
}

// Client avec service role pour les opérations côté serveur qui nécessitent de bypasser RLS
export const supabaseAdmin = supabaseUrl && supabaseServiceRoleKey
  ? createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : null

// Debug: vérifier que le client est bien créé
if (supabaseAdmin) {
  console.log('supabaseAdmin client created successfully');
} else {
  console.warn('supabaseAdmin client is null - check environment variables');
}

