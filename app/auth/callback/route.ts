import { NextResponse, type NextRequest } from "next/server";

import { createSupabaseServerClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const providerError =
    request.nextUrl.searchParams.get("error_description") ??
    request.nextUrl.searchParams.get("error");
  const providerErrorCode =
    request.nextUrl.searchParams.get("error")?.toLowerCase() ?? "";
  const providerErrorText =
    `${providerErrorCode} ${providerError?.toLowerCase() ?? ""}`;

  function redirectToLogin(reason: "callback" | "oauth" | "canceled" | "provider" | "configuration") {
    return NextResponse.redirect(
      new URL(`/login?error=${reason}`, request.nextUrl.origin),
    );
  }

  if (!code) {
    if (providerError) {
      if (
        providerErrorText.includes("cancel") ||
        providerErrorText.includes("access_denied")
      ) {
        return redirectToLogin("canceled");
      }
      if (
        providerErrorText.includes("provider is not enabled") ||
        providerErrorText.includes("provider") && providerErrorText.includes("enabled")
      ) {
        return redirectToLogin("provider");
      }
      if (
        providerErrorText.includes("invalid_client") ||
        providerErrorText.includes("client_id") ||
        providerErrorText.includes("configuration")
      ) {
        return redirectToLogin("configuration");
      }
      return redirectToLogin("oauth");
    }
    return redirectToLogin("callback");
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("[auth/callback] Session exchange failed:", error.message);
    return redirectToLogin("oauth");
  }

  return NextResponse.redirect(new URL("/dashboard", request.nextUrl.origin));
}
