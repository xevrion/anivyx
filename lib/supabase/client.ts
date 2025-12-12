// Supabase client setup for v1.5
// This file will be used when implementing authentication and database sync

import { createClient } from "@supabase/supabase-js";

// These will be environment variables in v1.5
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

