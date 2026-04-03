import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

console.log('🔄 Bootstrapping Supabase Client...');
console.log('📡 Target URL:', supabaseUrl ? supabaseUrl : '[NULL]');

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ CRITICAL: Supabase environment variables missing! External API operations will fail.');
} else {
  console.log('✅ Supabase client credentials detected. Instantiating core networking module.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
