// Publie dans la rubrique Documentation les fichiers listés dans
// seed-documents/documents.json (dépôt dans le bucket privé + fiche publiée).
// Usage : node --env-file=.env scripts/add-documents.mjs
// Lancé aussi automatiquement avant chaque build (npm run prebuild) : sans effet
// si le document est déjà publié.
// Nécessite SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY, et au moins un compte
// « validateur » (table user_roles), enregistré comme auteur.
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const url =
  process.env.SUPABASE_URL ??
  process.env.VITE_SUPABASE_URL ??
  "https://ijrxoyhndajeervicqrv.supabase.co";
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.warn("add-documents : SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY absents, étape ignorée.");
  process.exit(0);
}
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const { data: roles, error: roleError } = await db
  .from("user_roles")
  .select("user_id")
  .eq("role", "validateur")
  .limit(1);
if (roleError || !roles?.length) {
  console.warn(
    "add-documents : aucun compte validateur (table user_roles), étape ignorée.",
  );
  process.exit(0);
}
const authorId = roles[0].user_id;

const listFile = "seed-documents/documents.json";
const docs = JSON.parse(await readFile(listFile, "utf8").catch(() => "[]"));
for (const doc of docs) {
  const { data: existing } = await db
    .from("publications")
    .select("id")
    .eq("kind", "document")
    .eq("title", doc.title)
    .maybeSingle();
  if (existing) {
    console.log(`= déjà présent : ${doc.title}`);
    continue;
  }
  // Fichier public (public/documents) : servi par le site, pas de dépôt dans le stockage privé.
  const isPublic = doc.public !== false;
  const bytes = await readFile(isPublic ? `public/documents/${doc.file}` : `seed-documents/${doc.file}`);
  const filePath = isPublic
    ? `/documents/${doc.file}`
    : `${randomUUID()}/${doc.file.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  if (!isPublic) {
    const up = await db.storage
      .from("publications")
      .upload(filePath, bytes, { contentType: "application/pdf" });
    if (up.error) throw up.error;
  }
  const ins = await db.from("publications").insert({
    kind: "document",
    title: doc.title,
    theme: doc.theme,
    body: doc.body,
    source: doc.source,
    content_type: doc.content_type,
    file_path: filePath,
    file_name: doc.file,
    file_size: bytes.length,
    workflow: "published",
    published: true,
    archived: false,
    author_id: authorId,
  });
  if (ins.error) {
    if (!isPublic) await db.storage.from("publications").remove([filePath]);
    throw ins.error;
  }
  console.log(`✓ publié : ${doc.title}`);
}
