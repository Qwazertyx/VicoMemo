import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Auth callback for email confirmation (and any other PKCE flow).
 *
 * Supabase sends the confirmation email link to its own /auth/v1/verify
 * endpoint, which then redirects the user here with a `?code=…`. We exchange
 * that code for a real session (setting the auth cookies) and forward the user
 * on to `next` — so after confirming their email they land back in the app
 * already logged in.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${resolveOrigin(request, origin)}${next}`);
    }
  }

  // No code, or the exchange failed (expired/used link).
  return NextResponse.redirect(
    `${resolveOrigin(request, origin)}/login?error=confirmation`
  );
}

/**
 * Only allow same-origin, path-based redirects (must start with a single "/").
 * Prevents an open redirect via a crafted ?next=https://evil.com link.
 */
function safeNext(value: string | null): string {
  if (value && /^\/(?!\/)/.test(value)) return value;
  return "/decks";
}

/**
 * Behind a proxy (e.g. Vercel) the request origin can be the internal host, so
 * prefer the forwarded host for the redirect. In development, use the origin.
 */
function resolveOrigin(request: Request, origin: string): string {
  if (process.env.NODE_ENV === "development") return origin;
  const forwardedHost = request.headers.get("x-forwarded-host");
  return forwardedHost ? `https://${forwardedHost}` : origin;
}
