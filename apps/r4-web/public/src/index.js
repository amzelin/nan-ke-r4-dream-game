import { getSupabaseClient } from "./supabase.js";

const supabase = await getSupabaseClient();
const { data } = await supabase.auth.getSession();

window.location.replace(data?.session ? "./dreams.html" : "./login.html");
