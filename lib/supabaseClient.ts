
import { createClient } from '@supabase/supabase-js';

// Credentials provided by the user
const supabaseUrl = 'https://ixldtbhjwympysidkwlr.supabase.co';
const supabaseKey = 'sb_publishable_F7rABx5ToFOj19Op_nAATA_CHSdEBWt';

export const supabase = createClient(supabaseUrl, supabaseKey);
