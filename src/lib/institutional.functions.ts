import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { supabaseUrl, supabasePublishableKey } from "./env";
import { contentSchema, concernSchema } from "./editorial-schema";
export const getInstitutional = createServerFn({ method: "GET" }).handler(async () => {
  const url = supabaseUrl();
  const key = supabasePublishableKey();
  if (!url || !key) throw new Error("Contenus indisponibles");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const result = await client
    .from("institutional_content")
    .select("*")
    .eq("workflow", "published")
    .eq("archived", false)
    .order("updated_at", { ascending: false });
  if (result.error) throw new Error("Contenus indisponibles");
  return result.data;
});
export const saveInstitutional = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(contentSchema)
  .handler(async ({ data, context }) => {
    const { data: roles, error } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    if (error || !roles?.some((r) => r.role === "admin" || r.role === "validateur"))
      throw new Error("Accès réservé à la rédaction");
    if (
      ["validated", "published"].includes(data.workflow) &&
      !roles.some((r) => r.role === "validateur")
    )
      throw new Error("Un validateur doit approuver ce contenu");
    if (
      data.workflow === "published" &&
      (!data.source.trim() || ["security", "complaint-config"].includes(data.section))
    )
      throw new Error("Une source validée est requise. Les mécanismes sensibles restent privés.");
    const { id, ...values } = data;
    const result = id
      ? await context.supabase.from("institutional_content").update(values).eq("id", id)
      : await context.supabase.from("institutional_content").insert(values);
    if (result.error) throw new Error("Enregistrement impossible");
    return { ok: true };
  });
export const submitConcern = createServerFn({ method: "POST" })
  .inputValidator(concernSchema)
  .handler(async () => {
    // Activation requires a verified institutional mechanism; do not collect personal data before that approval.
    throw new Error(
      "Le mécanisme institutionnel de réclamation n’est pas encore ouvert sur ce site.",
    );
  });
