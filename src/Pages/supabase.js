import { createClient } from "@supabase/supabase-js";

const supabaseURL = "https://whzpxayykqsualttexbr.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndoenB4YXl5a3FzdWFsdHRleGJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1MzE5NDEsImV4cCI6MjExMjEwNzk0MX0.zLAPL2T6oe24lxOfTO6DItc5wyaHcQdYYiltahORh8w"

const supabase = createClient(supabaseURL, supabaseKey);
export default supabase;

// import { createClient } from "@supabase/supabase-js";

// const supabaseUrl =
//   import.meta.env.VITE_SUPABASE_URL || "https://whzpxayykqsualttexbr.supabase.co";
// const supabaseAnonKey =
//   import.meta.env.VITE_SUPABASE_ANON_KEY ||
//   "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndoenB4YXl5a3FzdWFsdHRleGJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwMTM1NTgsImV4cCI6MjA4NzU4OTU1OH0.2N52F58a6n0-4s38OEv1w_R0rJ9b4G4K2c8X6l1m7N0";

// export const supabase = createClient(supabaseUrl, supabaseAnonKey);
// export default supabase;