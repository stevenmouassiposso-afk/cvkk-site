// Configuration Vite autonome (sans @lovable.dev/vite-tanstack-config).
// Nitro détecte automatiquement Vercel au déploiement (serveur Node en local).
import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

// Build statique pour GitHub Pages (site de projet servi sous /cvkk-site/).
// Activé uniquement dans le workflow (GITHUB_PAGES=true) ; Vercel et le local restent en SSR.
const isGitHubPages = process.env.GITHUB_PAGES === "true";
const pagesBase = process.env.PAGES_BASE_PATH ?? "/cvkk-site/";

// Les médias (public/media) sont référencés par des URL absolues dans src/assets/*.asset.json :
// on y ajoute le chemin de base pour qu'ils restent valides sous /cvkk-site/.
function assetJsonBase(base: string): Plugin {
  return {
    name: "asset-json-base",
    enforce: "pre",
    load(id) {
      const file = id.split("?")[0];
      if (!file.endsWith(".asset.json")) return null;
      const data = JSON.parse(readFileSync(file, "utf8"));
      if (typeof data.url === "string" && data.url.startsWith("/")) {
        data.url = base.replace(/\/$/, "") + data.url;
      }
      return JSON.stringify(data);
    },
  };
}

export default defineConfig({
  base: isGitHubPages ? pagesBase : "/",
  server: { port: 8080 },
  plugins: [
    ...(isGitHubPages ? [assetJsonBase(pagesBase)] : []),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    tanstackStart({
      // Point d'entrée serveur personnalisé (gestion des erreurs SSR) : src/server.ts
      server: { entry: "server" },
      ...(isGitHubPages && {
        // Pages ne sert que des fichiers : on prérend les pages publiques
        // et on génère un shell SPA (404.html) pour les autres routes.
        prerender: { enabled: true, crawlLinks: true, failOnError: false },
        spa: { enabled: true, prerender: { outputPath: "/404.html", crawlLinks: true } },
      }),
    }),
    nitro(),
    viteReact(),
  ],
  resolve: {
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-query"],
  },
});
