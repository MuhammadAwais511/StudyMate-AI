import { createBrowserClient } from "@supabase/ssr";

import {
  getSupabaseConfig,
  supabaseCookieOptions,
} from "@/utils/supabase/config";
import type { Database } from "@/types/database";

export function createSupabaseBrowserClient() {
  const { publishableKey, url } = getSupabaseConfig();
  return createBrowserClient<Database>(url, publishableKey, {
    cookieOptions: supabaseCookieOptions,
  });
}
