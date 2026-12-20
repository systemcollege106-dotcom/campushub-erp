import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://nryfpvlvlptnyvbbfihx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_rbOh0FjfFIlZERIB_6UoiQ_Xk-LuOz9';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export async function fetchWithFallback(table, fallbackData) {
  try {
    const { data, error } = await supabase.from(table).select('*');
    if (error || !data || data.length === 0) {
      return { data: fallbackData, source: 'fallback' };
    }
    return { data, source: 'supabase' };
  } catch {
    return { data: fallbackData, source: 'fallback' };
  }
}

export async function safeUpsert(table, payload) {
  try {
    const { error } = await supabase.from(table).upsert(payload);
    return !error;
  } catch {
    return false;
  }
}
