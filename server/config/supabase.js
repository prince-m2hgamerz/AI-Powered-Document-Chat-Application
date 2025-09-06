import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.warn('⚠️  Supabase configuration missing. Please set up your environment variables:');
  console.warn('   - VITE_SUPABASE_URL');
  console.warn('   - SUPABASE_SERVICE_ROLE_KEY');
  console.warn('   Copy .env.example to .env and add your Supabase credentials.');
  process.exit(1);
}

// Create Supabase client with service role key for server-side operations
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Test connection
supabase.from('documents').select('count', { count: 'exact', head: true })
  .then(() => console.log('✅ Supabase connection established'))
  .catch(err => console.error('❌ Supabase connection failed:', err.message));