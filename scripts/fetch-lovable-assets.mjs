// Rapatrie une fois pour toutes les images et vidéos hébergées par Lovable
// dans public/media/, puis réécrit les fichiers src/assets/*.asset.json
// pour qu'ils pointent vers ces copies locales.
// Usage : node scripts/fetch-lovable-assets.mjs
import { readdir, readFile, writeFile, mkdir, stat } from "node:fs/promises";
import path from "node:path";

const SOURCE = process.env.LOVABLE_SITE ?? "https://cvkk.lovable.app";
const assetsDir = path.resolve("src/assets");
const mediaDir = path.resolve("public/media");
await mkdir(mediaDir, { recursive: true });

for (const name of await readdir(assetsDir)) {
  if (!name.endsWith(".asset.json")) continue;
  const file = path.join(assetsDir, name);
  const meta = JSON.parse(await readFile(file, "utf8"));
  if (!meta.url.startsWith("/__l5e/")) continue; // déjà local
  const target = path.join(mediaDir, meta.original_filename);
  const exists = await stat(target)
    .then((s) => s.size === meta.size)
    .catch(() => false);
  if (!exists) {
    const res = await fetch(SOURCE + meta.url).catch(() => null);
    if (!res?.ok) {
      console.warn(`! ${name} : téléchargement impossible, lien Lovable conservé`);
      continue;
    }
    await writeFile(target, Buffer.from(await res.arrayBuffer()));
  }
  meta.url = `/media/${meta.original_filename}`;
  await writeFile(file, JSON.stringify(meta, null, 2) + "\n");
  console.log(`✓ ${meta.original_filename}`);
}
