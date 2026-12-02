import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import "server-only";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createSupabaseClient(
  supabaseUrl,
  supabaseKey
);
