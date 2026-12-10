import { createClient } from "@supabase/supabase-js";

// The URL and publishable key are public by design: row level security in the database protects the data.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://byefcbcoqtkdtcghxgnp.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "__SUPABASE_KEY__";

export const supabase = createClient(URL, KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: "dmatrix-auth" },
});
