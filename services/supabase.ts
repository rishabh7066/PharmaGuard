/// <reference types="vite/client" />
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AnalysisResponse, HistoryItem } from '../types';

export interface UserProfile {
  avatar_url?: string;
  full_name?: string;
  role?: string;
  contact_email?: string;
  contact_phone?: string;
  degree?: string;
  specialty?: string;
  license_number?: string;
  npi_number?: string;
  institution?: string;
  department?: string;
  access_level?: string;
  notifications_sms?: boolean;
  export_format?: 'JSON' | 'PDF';
}

export interface User {
  id: string;
  email?: string;
  app_metadata?: {
    provider?: string;
    [key: string]: any;
  };
  user_metadata?: UserProfile; // Typed user metadata
  aud: string;
  created_at: string;
}

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------

// Provided Credentials
const DEFAULT_URL = "https://dyiprfkgkclfanoplviw.supabase.co";
const DEFAULT_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR5aXByZmtna2NsZmFub3Bsdml3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDk5MzQsImV4cCI6MjA4NzA4NTkzNH0.Pyyv8fUfprGmcisC-N4dq2Qhs_6cgiu55FcxIiOlHdU";

// Helper to get config from Env, LocalStorage, or Default Provided Keys
const getSupabaseConfig = () => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const localUrl = localStorage.getItem('pharmaguard_supabase_url');
  const localKey = localStorage.getItem('pharmaguard_supabase_key');

  const finalUrl = (typeof envUrl === 'string' && envUrl.length > 0) ? envUrl : (localUrl || DEFAULT_URL);
  const finalKey = (typeof envKey === 'string' && envKey.length > 0) ? envKey : (localKey || DEFAULT_KEY);

  return { url: finalUrl, key: finalKey };
};

const { url: SUPABASE_URL, key: SUPABASE_KEY } = getSupabaseConfig();

const isConfigured = SUPABASE_URL.length > 0 && SUPABASE_KEY.length > 0;

// Exporting 'supabase' as a mutable reference or re-initializing isn't clean in ES modules 
// without a wrapper, but for this app structure, we initialize once.
// If keys are missing, it is null.
export const supabase: SupabaseClient | null = isConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

export const isSupabaseConfigured = () => isConfigured;

export const updateSupabaseConfig = (url: string, key: string) => {
  if (!url || !key) return;
  localStorage.setItem('pharmaguard_supabase_url', url);
  localStorage.setItem('pharmaguard_supabase_key', key);
  // Force reload to re-initialize the module with new keys
  window.location.reload();
};

const throwConfigError = () => {
  throw new Error("Backend connection failed. Please check your network or configuration.");
};

// ---------------------------------------------------------
// AUTHENTICATION
// ---------------------------------------------------------

export const loginWithGoogle = async () => {
  if (!supabase) throwConfigError();

  const { data, error } = await supabase!.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin
    }
  });

  if (error) throw error;
  return data;
};

export const signInWithEmail = async (email: string, password: string) => {
  if (!supabase) throwConfigError();

  const { data, error } = await supabase!.auth.signInWithPassword({
    email,
    password
  });

  if (error) throw error;
  return data;
};

export const signUpWithEmail = async (email: string, password: string) => {
  if (!supabase) throwConfigError();

  const { data, error } = await supabase!.auth.signUp({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

export const logout = async () => {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const updateUserProfile = async (profile: UserProfile) => {
  if (!supabase) throw new Error("Backend not connected");

  const { data, error } = await supabase.auth.updateUser({
    data: profile
  });

  if (error) throw error;
  return data;
};

// Legacy support alias
export const updateUserAvatar = async (avatarUrl: string) => {
  return updateUserProfile({ avatar_url: avatarUrl });
};

export const subscribeToAuth = (callback: (user: User | null) => void) => {
  if (!supabase) {
    callback(null);
    return () => { };
  }

  // Check initial session
  supabase.auth.getSession().then(({ data }: any) => {
    const session = data?.session;
    callback((session?.user as User) ?? null);
  });

  // Listen for changes
  const { data } = supabase.auth.onAuthStateChange((_event: any, session: any) => {
    callback((session?.user as User) ?? null);
  });

  return () => {
    if (data && typeof data.subscription?.unsubscribe === 'function') {
      data.subscription.unsubscribe();
    }
  };
};

// ---------------------------------------------------------
// DATABASE (Table: 'analyses')
// ---------------------------------------------------------

export const saveAnalysisToCloud = async (userId: string, results: AnalysisResponse[]) => {
  if (!supabase || !results.length) return;

  const { error } = await supabase.from('analyses').insert({
    user_id: userId,
    patient_id: results[0].patient_id,
    drug_count: results.length,
    results: results // Storing the full JSON object
  });

  if (error) {
    console.error("Error saving to Supabase:", error);
    throw error;
  }
};

export const migrateLocalHistory = async (userId: string, items: HistoryItem[]) => {
  if (!supabase || items.length === 0) return;

  // Transform HistoryItem[] to database payload
  const payload = items.map(item => ({
    user_id: userId,
    patient_id: item.patientId,
    drug_count: item.drugCount,
    results: item.results,
    created_at: item.date
  }));

  const { error } = await supabase.from('analyses').insert(payload);
  if (error) console.error("Migration error:", error);
};

export const clearUserHistory = async (userId: string) => {
  if (!supabase) return;
  const { error } = await supabase.from('analyses').delete().eq('user_id', userId);
  if (error) {
    console.error("Error clearing history:", error);
    throw error;
  }
};

export const subscribeToHistory = (userId: string, callback: (items: HistoryItem[]) => void) => {
  if (!supabase) return () => { };

  const fetchHistory = async () => {
    const { data, error } = await supabase
      .from('analyses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      console.error("Error fetching history:", error);
      return;
    }

    const items: HistoryItem[] = (data || []).map((row: any) => ({
      id: row.id,
      patientId: row.patient_id,
      date: row.created_at,
      timestamp: new Date(row.created_at).getTime(),
      drugCount: row.drug_count,
      results: row.results
    }));

    callback(items);
  };

  // Initial fetch
  fetchHistory();

  // Real-time subscription
  const channel = supabase
    .channel('public:analyses')
    .on(
      'postgres_changes',
      {
        event: '*', // Listen to INSERT, UPDATE, DELETE
        schema: 'public',
        table: 'analyses',
        filter: `user_id=eq.${userId}`
      },
      (payload) => {
        fetchHistory(); // Refresh list on change
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};