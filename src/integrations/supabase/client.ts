import { createClient } from "@supabase/supabase-js";

// Paste your own project values here (Supabase dashboard > Project Settings > API).
// The anon key is safe to ship in the browser; never put the service role key here.
const SUPABASE_URL = "https://ozonehyabgevycbceguc.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_4jNQ_yWz_fes5TnfLTCTeA_h1wPtT6y";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
