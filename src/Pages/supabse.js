import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://whzpxayykqsualttexbr.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndoenB4YXl5a3FzdWFsdHRleGJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1MzE5NDEsImV4cCI6MjExMjEwNzk0MX0.zLAPL2T6oe24lxOfTO6DItc5wyaHcQdYYiltahORh8w";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;

