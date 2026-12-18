import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";
import { supabaseUrl, supabasePublishableKey } from "./env";
import { workflowSchema, projectStatusSchema } from "./editorial-schema";
export const themes = [
  "Paix & sécurité",
  "Énergie",
  "Agriculture",
  "Logistique",
  "Finance",
  "Formation",
  "Conservation",
  "Gouvernance",
];
export const getPublications = createServerFn({ method: "GET" }).handler(async () => {
  const url = supabaseUrl();
  const key = supabasePublishableKey();
  if (!url || !key) throw new Error("Service de publication indisponible");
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
  const { data, error } = await client
    .from("publications")
    .select("*")
    .eq("published", true)
    .eq("archived", false)
    .eq("workflow", "published")
    .order("created_at", { ascending: false });
  if (error) throw new Error("Les publications ne sont pas disponibles.");
  return data;
});
export const getEditorial = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: roles, error: roleError } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    const validator = roles?.some((r) => r.role === "validateur") ?? false;
    const allowed = !roleError && (validator || !!roles?.some((r) => r.role === "admin"));
    if (!allowed)
      return { allowed: false, validator: false, entries: [], content: [], concerns: [] };
    const [entries, content, concerns] = await Promise.all([
      context.supabase.from("publications").select("*").order("created_at", { ascending: false }),
      context.supabase.from("institutional_content").select("*").order("section"),
      context.supabase
        .from("community_concerns")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);
    if (entries.error || content.error || concerns.error) throw new Error("Lecture impossible");
    return {
      allowed: true,
      validator,
      entries: entries.data,
      content: content.data,
      concerns: concerns.data,
    };
  });
export const entrySchema = z.object({
  id: z.string().uuid().optional(),
  kind: z.enum(["article", "document"]),
  title: z.string().trim().min(3).max(200),
  theme: z.string().trim().min(2).max(100),
  body: z.string().max(100000),
  workflow: workflowSchema,
  project_status: projectStatusSchema,
  priority: z.string().max(100),
  territory: z.string().max(150),
  content_type: z.string().max(100),
  source: z.string().max(2000),
  file_path: z.string().max(500).nullable(),
  file_name: z.string().max(255).nullable(),
  file_size: z.number().nonnegative().nullable(),
});
export const savePublication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(entrySchema)
  .handler(async ({ data, context }) => {
    const { data: roles } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    if (!roles?.some((r) => r.role === "admin" || r.role === "validateur"))
      throw new Error("Accès réservé à la rédaction");
    const validator = roles.some((r) => r.role === "validateur");
    if (["validated", "published"].includes(data.workflow) && !validator)
      throw new Error("Seul un validateur peut approuver et publier.");
    if (
      data.workflow === "published" &&
      (!data.source.trim() || (data.kind === "document" && !data.file_path))
    )
      throw new Error("Une source et le fichier du document sont requis avant publication.");
    if (data.file_path && !/^[a-f0-9-]{36}\/[a-zA-Z0-9._-]+$/.test(data.file_path))
      throw new Error("Fichier invalide");
    const { id, ...fields } = data;
    const values = { ...fields, published: data.workflow === "published", archived: false };
    const result = id
      ? await context.supabase.from("publications").update(values).eq("id", id)
      : await context.supabase
          .from("publications")
          .insert({ ...values, author_id: context.userId });
    if (result.error) throw new Error("Enregistrement impossible");
    return { ok: true };
  });
// Archiving preserves both the record and its file, rather than deleting content.
export const deletePublication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.string().uuid())
  .handler(async ({ data, context }) => {
    const { data: roles } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    if (!roles?.some((r) => r.role === "admin" || r.role === "validateur"))
      throw new Error("Accès réservé à la rédaction");
    const { error } = await context.supabase
      .from("publications")
      .update({ archived: true, published: false, workflow: "draft" })
      .eq("id", data);
    if (error) throw new Error("Archivage impossible");
    return { ok: true };
  });
export const getDocumentLink = createServerFn({ method: "POST" })
  .inputValidator(z.string().uuid())
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: pub } = await supabaseAdmin
      .from("publications")
      .select("file_path,file_name")
      .eq("id", data)
      .eq("published", true)
      .eq("archived", false)
      .eq("workflow", "published")
      .eq("kind", "document")
      .maybeSingle();
    if (!pub?.file_path) throw new Error("Document indisponible");
    const { data: signed, error } = await supabaseAdmin.storage
      .from("publications")
      .createSignedUrl(pub.file_path, 60, { download: pub.file_name || true });
    if (error || !signed) throw new Error("Document indisponible");
    return { url: signed.signedUrl };
  });
