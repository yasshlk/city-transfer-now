import { createClient } from '@supabase/supabase-js';

// Supabase configuration - Environment variables are automatically handled by Vite
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate environment variables without exposing them
const validateEnvironment = () => {
  if (!supabaseUrl || supabaseUrl === 'https://your-project-id.supabase.co') {
    console.warn('⚠️ Supabase URL not configured. Please set VITE_SUPABASE_URL environment variable.');
    return false;
  }
  if (!supabaseAnonKey || supabaseAnonKey === 'your-anon-key-here') {
    console.warn('⚠️ Supabase Anon Key not configured. Please set VITE_SUPABASE_ANON_KEY environment variable.');
    return false;
  }
  return true;
};

// Create Supabase client only if environment is properly configured
export const supabase = validateEnvironment() 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Check if Supabase is properly configured
export const isSupabaseConfigured = () => {
  return validateEnvironment() && supabase !== null;
};

// Secure connection test function
export const testSupabaseConnection = async () => {
  if (!isSupabaseConfigured()) {
    return { success: false, error: 'Supabase not configured' };
  }
  
  try {
    // Test connection with a simple query that doesn't expose sensitive data
    const { data, error } = await supabase!.from('locations').select('count').limit(1);
    return { success: !error, error: error?.message };
  } catch (error) {
    return { success: false, error: 'Connection failed' };
  }
};