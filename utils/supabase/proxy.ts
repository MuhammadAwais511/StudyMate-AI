import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  getSupabaseConfig,
  supabaseCookieOptions,
} from "@/utils/supabase/config";
import { isUnauthenticatedAuthError } from "@/utils/supabase/auth-errors";

export async function updateSupabaseSession(request: NextRequest) {
  const { publishableKey, url } = getSupabaseConfig();
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookieOptions: supabaseCookieOptions,
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, options, value }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([name, value]) =>
          supabaseResponse.headers.set(name, value),
        );
      },
    },
  });

  const { error } = await supabase.auth.getClaims();

  if (error && !isUnauthenticatedAuthError(error)) {
    throw error;
  }

  return supabaseResponse;
}
