# Couloir Vert Kivu-Kinshasa — site institutionnel

Site TanStack Start (React, SSR) + Supabase, déployé sur Vercel. Indépendant de Lovable.

## Fonctionnalités conservées

Pages institutionnelles, carte interactive, actualités et articles, bibliothèque documentaire,
tableau des engagements, espace rédaction avec circuit de validation
(Brouillon → En relecture → Validé → Publié), connexion e-mail/mot de passe et Google,
assistant Couloir Vert (public et conversations privées).

## Installation locale

```sh
npm install
cp .env.example .env        # puis renseigner les valeurs
node scripts/fetch-lovable-assets.mjs   # une seule fois : rapatrie images et vidéo
npm run dev                 # http://localhost:8080
```

## Base de données (Supabase)

1. Créer un projet sur https://supabase.com.
2. SQL Editor : exécuter `supabase/setup.sql` (schéma, sécurité, bucket privé, contenus publiés).
3. Authentication > Users : créer le compte de rédaction, puis exécuter `supabase/grant-roles.sql`
   après y avoir mis l'adresse e-mail.
4. Authentication > URL Configuration : Site URL = l'adresse du site ; ajouter
   `https://<domaine>/auth` dans Redirect URLs.
5. (Facultatif) Google : Authentication > Providers > Google.
6. Publier les documents de départ (booklet) : `node --env-file=.env scripts/add-documents.mjs`.

Ensuite, les documents s'ajoutent depuis /administration (20 Mo maximum par fichier).

## Déploiement Vercel

Importer le dépôt dans Vercel (framework détecté automatiquement, commande `npm run build`),
puis saisir les variables de `.env.example` dans Settings > Environment Variables.
Penser à remplacer le domaine dans `public/sitemap.xml` et `public/robots.txt`.
