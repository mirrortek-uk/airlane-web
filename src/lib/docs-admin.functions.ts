import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Accounts allowed to hold the admin role. Claiming is closed to everyone else. */
const ADMIN_EMAILS = new Set(["lonzo.huang@gmail.com"]);

/**
 * Admin claim is restricted to the site-owner account(s) in ADMIN_EMAILS.
 * Lets the owner re-grant the role if the user_roles row is ever removed;
 * every other signed-in user is denied, even when no admin exists.
 */
export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const email = (context.claims as { email?: string }).email?.toLowerCase();
    if (!email || !ADMIN_EMAILS.has(email)) {
      return { granted: false as const, reason: "restricted" as const };
    }

    const { data: existing } = await supabaseAdmin
      .from("user_roles")
      .select("id")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (existing) {
      return { granted: false as const, reason: "already_admin" as const };
    }

    const { error } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: context.userId, role: "admin" });
    if (error) throw new Error(error.message);

    return { granted: true as const };
  });
