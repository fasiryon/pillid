import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables');
}

// Client-side Supabase client (for use in components and client components)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side Supabase client (for use in Server Components and API routes)
export function createServerClient() {
  return createClient(supabaseUrl!, supabaseAnonKey!);
}

