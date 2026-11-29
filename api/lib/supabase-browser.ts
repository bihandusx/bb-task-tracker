import { createClient } from "@supabase/supabase-js";

// Used in the browser. It keeps the logged-in session for you.
export const supabaseBrowser = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);