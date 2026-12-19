# Prompt — Mise en conformité et refonte du site Couloir Vert Kivu-Kinshasa

> À coller dans le chat de l'agent de VS Code (Copilot en mode Agent, Claude Code, Cline…),
> dossier `cvkk-site` ouvert. L'agent peut aussi lire ce fichier : « Applique docs/PROMPT-REFONTE-VSCODE.md ».

---

Tu travailles sur le site institutionnel du **Couloir Vert Kivu-Kinshasa** (dépôt `cvkk-site`).
Stack : TanStack Start (React, SSR) + Tailwind, Supabase (base, stockage privé, auth), déployé sur **Vercel**.
Lis d'abord `AGENTS.md`, `README.md`, `src/lib/site-content.ts`, `src/routes/` et `src/lib/assistant-content.json`.

Objectif : aligner **tout** le site (pages, métadonnées, base de connaissances de l'assistant) sur la
stratégie officielle de communication ci-dessous, sans casser les fonctionnalités existantes.

## Règles absolues

1. **Ne rien inventer** : ni citation, témoignage, partenaire, résultat, chiffre, date, coordonnée institutionnelle.
   Si une information manque, laisse un emplacement clairement marqué « Contenu à valider » (ou un brouillon en base),
   jamais un texte fictif présenté comme réel.
2. **Distinguer systématiquement** : objectif · projet en préparation · projet en cours · résultat obtenu
   (statuts `objective` / `preparation` / `ongoing` / `achieved` déjà présents en base). Les trois objectifs
   structurants ne sont **jamais** présentés comme des résultats acquis.
3. **Distinguer** les acquis antérieurs du modèle de l'Alliance Virunga des résultats propres au Couloir Vert.
4. **Intégrer les textes institutionnels fournis sans en modifier le sens** (section « Textes à intégrer »).
5. **Ne supprimer aucun contenu, document, route ni donnée** sans validation : conserver les anciens liens
   par redirection (`/about`, `/media`, `/articles`, `/carte`, `/contact` redirigent déjà — à préserver).
6. Ne pas toucher : `src/integrations/supabase/*`, `src/lib/ai.server.ts`, le circuit de validation éditoriale,
   les règles RLS, `scripts/add-documents.mjs`, `seed-documents/`.
7. Ne jamais écrire de clé secrète dans le code (seules l'URL et la clé *publishable* Supabase y sont autorisées).
8. À la fin : `npm run lint`, `npm test`, `npm run build` doivent passer. Ajoute ou mets à jour les tests
   de `src/test/institutional-rules.test.ts` pour verrouiller le vocabulaire interdit (voir plus bas).

## Identité institutionnelle (à appliquer partout)

- Nom : **COULOIR VERT KIVU-KINSHASA**
- Signature : **PAIX · DÉVELOPPEMENT · NATURE** (issue du booklet officiel ; ne pas en inventer une autre)
- Promesse : **Relier l'Est et l'Ouest par un développement économique durable**
- Logique d'action : **Sécuriser · Produire · Transformer · Transporter · Financer · Former · Protéger**
- Palette : vert forêt `#183D2D`, vert végétal `#7D9B63`, bleu fleuve `#225A79`, ocre `#BC9856`, blanc naturel `#F4F2E9`
  (si la charte graphique CVKK fournie diffère, la charte prime). Typographie : selon la charte CVKK ; texte courant en Inter.
- Direction photo : populations et activités économiques autant que forêts ; photos officielles autorisées uniquement ;
  pas d'image générée ou générique pour illustrer une réalisation réelle.
- Mobile d'abord, faible débit (images compressées, lazy-loading, vidéo non lue automatiquement), FR/EN
  (architecture prête pour des contenus pédagogiques en lingala et en swahili).

## Corrections terminologiques obligatoires

| À remplacer | Par |
|---|---|
| Initiative régionale | Initiative stratégique de l'État |
| Corridor écologique transfrontalier | Aire protégée à vocation de réserve communautaire |
| 6 provinces | 10 provinces, dont la Ville-Province de Kinshasa |
| Créé en 2024 | Conçu en 2024 et institué le 15 janvier 2025 |
| Décret présidentiel | Décret n°25/04 du 15 janvier 2025 |
| 544 270 km² de forêt | 544 270 km² de superficie territoriale |
| Paix · Développement · Préservation / Nature · Développement · Stabilité | Paix · Développement · Nature |
| Feuille de route 2027 | Feuille de route 2026-2027 |
| CLPE | CLIP : Consentement libre, informé et préalable |
| Investissez dans la forêt | Investir dans l'économie verte |
| Soutien présidentiel | Une impulsion présidentielle |
| Coalition internationale | Un projet d'État, porté avec de multiples acteurs |
| Ce que nous avons déjà accompli | Acquis du modèle de l'Alliance Virunga et résultats du Couloir Vert |

Formulations **interdites** partout (y compris assistant, métadonnées, alt d'images) :
« corridor transfrontalier », « décret présidentiel de création », « initiative régionale », « investissez dans la forêt ».
Retirer toute citation attribuée à une personnalité ou institution sans source authentifiée.

**Constat d'audit (décembre 2026)** : les pages sont déjà en grande partie conformes, mais
`src/lib/assistant-content.json` (base de connaissances de l'assistant) est un instantané de l'**ancien** site :
il contient encore « transfrontalier », « 6 provinces », « CLPE », « Investissez dans la forêt », « décret présidentiel »,
« Ce que nous avons déjà accompli ». → **Régénère ce fichier à partir des nouvelles pages publiques** (même format :
tableau de `{ path, title, text }` ou format existant), puis vérifie qu'aucun terme interdit n'y subsiste.

## Architecture (menu principal)

Accueil · Le Couloir Vert · Nos priorités · Les territoires · Gouvernance · Actualités · Documentation · Participer

| Rubrique | Contenu |
|---|---|
| Accueil | Vision, chiffres clés, objectifs, actualités |
| Le Couloir Vert | « Comprendre le Couloir Vert » : genèse, cadre juridique, ambition nationale, vocation communautaire |
| Nos priorités | Les 7 priorités de la feuille de route 2026-2027 + une page par priorité (`/priorites/$slug`) |
| Les territoires | Carte interactive, provinces, ETD, projets locaux |
| Gouvernance | Cadre institutionnel, coordination, partenaires |
| Actualités | « Actualités et espace presse » : communiqués, reportages, interviews, publications (Médias + Articles fusionnés) |
| Documentation | Textes légaux, études, rapports, ressources + tableau de bord public |
| Participer | Communautés locales, institutions et partenaires, investisseurs, contact |

## Page d'accueil (ordre des sections)

1. **Bannière** — sur-titre « PAIX · DÉVELOPPEMENT · NATURE », titre « Couloir Vert Kivu-Kinshasa », accroche
   « Relier l'Est et l'Ouest par un développement économique durable », texte : « Une initiative stratégique de l'État
   congolais qui fait converger paix, développement économique, intégration territoriale et préservation des ressources
   naturelles. » Boutons : Découvrir le Couloir Vert · Explorer les territoires.
2. **Un territoire d'envergure nationale** — 544 270 km² de superficie · 2 400 km d'étendue · 31,5 M habitants concernés ·
   10 provinces · 41 territoires · 166 ETD impliquées. Source affichée : Booklet institutionnel, pages 4 et 7.
   Texte : « Le Couloir Vert Kivu-Kinshasa relie les territoires de production, de transformation et de consommation
   autour d'un axe structuré par la Route nationale n°4, entre Beni et Kisangani, puis par le fleuve Congo jusqu'à
   Kinshasa. Il constitue un corridor économique et écologique intégré au service du développement durable de la
   République Démocratique du Congo. »
3. **Trois résultats structurants** (libellés « Objectif ») — 1 million de tonnes (transférer des denrées alimentaires du
   Kivu vers Kinshasa) · 500 000 emplois (contribuer à la création d'emplois et au développement des activités
   productives) · + de 100 000 km² (protéger des superficies supplémentaires de forêts naturelles). Mention :
   « Source : Feuille de route 2026-2027, section I, page 3. Il s'agit d'objectifs structurants et non de résultats déjà atteints. »
4. **Une impulsion présidentielle, une mobilisation de l'État** — titre « Une vision portée au sommet de l'État »,
   texte : « Le Couloir Vert Kivu-Kinshasa est une initiative portée au plus haut niveau de l'État par le Président de la
   République, pour faire converger paix, développement économique, intégration territoriale et préservation des
   ressources naturelles. » Légende : « Son Excellence Monsieur Félix-Antoine Tshisekedi Tshilombo, Président de la
   République Démocratique du Congo. » ⚠️ Texte de présentation institutionnelle (booklet p. 3), **pas** une citation :
   pas de guillemets ni de mise en forme de citation.
5. **Une réponse intégrée aux enjeux nationaux** — Paix et sécurité (stabiliser durablement les territoires et créer les
   conditions nécessaires au développement des activités économiques) · Développement économique (structurer une
   économie verte, créatrice d'emplois et d'opportunités au bénéfice des populations locales) · Préservation de la nature
   (renforcer la conservation de la biodiversité et la protection des écosystèmes forestiers du bassin du Congo).
6. **De la vision à l'action** — les 7 priorités, liens vers leurs pages.
7. **Le Couloir Vert en images** — film institutionnel (après vision et objectifs ; pas de lecture automatique).
8. **Actualités** — 3 dernières actualités *validées* avec date, territoire et priorité.
9. **Mobilisation** — trois parcours : Communautés locales (comprendre ses droits et participer aux consultations) ·
   Institutions et partenaires (découvrir le cadre de gouvernance et de coordination) · Investisseurs (découvrir les
   opportunités de l'économie verte).

## Textes à intégrer (sens inchangé)

### Le Couloir Vert → « Comprendre le Couloir Vert Kivu-Kinshasa » (sur-titre : Paix · Développement · Nature)

**Un instrument stratégique de l'État** — Le Couloir Vert Kivu-Kinshasa constitue un instrument stratégique de l'État
destiné à organiser, sur un même espace territorial, une réponse intégrée aux impératifs de sécurité, de développement
économique durable, de sécurité alimentaire, de création d'emplois et de préservation des écosystèmes forestiers du
bassin du Congo. Conçu en 2024 et institué par le Décret n°25/04 du 15 janvier 2025, le Couloir Vert Kivu-Kinshasa est
une aire protégée à vocation de réserve communautaire couvrant une superficie de 544 270 km².

**Relier l'Est et l'Ouest du pays** — S'étendant sur près de 2 400 kilomètres, le Couloir Vert articule les territoires de
production, de transformation et de consommation autour de la Route nationale n°4 et du fleuve Congo. Il vise à
favoriser la conservation de la nature et le développement d'une économie verte, en impliquant activement les
communautés locales. Cette ambition s'inscrit dans une logique d'intégration territoriale, de stabilisation durable des
territoires et de valorisation responsable des ressources naturelles.

**Un projet pour la paix, l'économie et les forêts** — Le Couloir Vert répond à trois urgences nationales : endiguer les
conflits armés dans les provinces orientales, lutter contre l'insécurité alimentaire et l'extrême pauvreté, et préserver
les écosystèmes forestiers du bassin du Congo. Il poursuit trois résultats structurants : transférer un million de tonnes
de denrées alimentaires du Kivu vers Kinshasa ; contribuer à la création de 500 000 emplois ; protéger plus de
100 000 km² supplémentaires de forêts naturelles.

**Une aire protégée à vocation communautaire** — Le Couloir Vert n'est pas un espace fermé aux activités humaines. Il
constitue un territoire à vocations multiples, au sein duquel les activités productives sont autorisées, encouragées et
encadrées lorsqu'elles respectent les objectifs écologiques et sociaux du programme. La participation des communautés
locales et des peuples autochtones, le respect de leurs droits, le Consentement libre, informé et préalable et le partage
des bénéfices constituent des principes essentiels de sa mise en œuvre.

**Une impulsion présidentielle, une mobilisation de l'État** — Porté au plus haut niveau de l'État par le Président de la
République, le Couloir Vert bénéficie d'un cadre de coordination stratégique et institutionnelle associant les
institutions de la République, les administrations publiques compétentes, les autorités provinciales et locales ainsi que
les partenaires de mise en œuvre. Par l'Ordonnance n°26/025 du 23 mars 2026, le Président de la République a nommé un
Conseiller spécial du Chef de l'État en charge du Couloir Vert Kivu-Kinshasa, chargé de l'assister dans la conception, la
coordination et le suivi de la mise en œuvre des initiatives relatives au développement du Couloir Vert.

**De la vision à la mise en œuvre** — La feuille de route 2026-2027 consacre la montée en puissance de la phase pilote du
Couloir Vert. Elle organise l'action autour de sept priorités structurantes : la sécurité, l'énergie, la transformation
agro-industrielle, la logistique et le corridor RN4, les systèmes financiers, la formation des jeunes et le consentement
de la communauté, ainsi que la conservation. L'ambition est de stabiliser durablement les territoires, de structurer une
économie verte à grande échelle et d'ancrer les bénéfices du développement dans les communautés locales.

*Sources rédactionnelles : décret n°25/04, articles 1 à 6 ; ordonnance n°26/025, article 2 ; booklet institutionnel,
pages 3 à 8 et 12 ; feuille de route 2026-2027, pages 3 et 4.*

### Nos priorités — titre « Sécuriser, produire, transformer, transporter, financer, former et protéger »

01 Sécurité — Protéger les communautés, sécuriser les axes économiques, stabiliser les territoires et créer les conditions d'exécution des autres priorités.
02 Énergie — Développer un socle énergétique au service des populations, des pôles de développement, des plateformes industrielles et des services essentiels.
03 Transformation agro-industrielle — Structurer les chaînes de valeur agricoles et industrielles, renforcer la production locale et créer des débouchés économiques pour les producteurs.
04 Logistique et corridor RN4 — Renforcer la connectivité entre les territoires de production, de transformation et de consommation grâce aux infrastructures routières, portuaires et fluviales.
05 Systèmes financiers — Développer les instruments de financement de proximité et favoriser l'inclusion économique des producteurs, des microentreprises et des PME.
06 Formation des jeunes et consentement de la communauté — Développer le capital humain, renforcer les compétences professionnelles et garantir une participation communautaire continue, documentée et vérifiable.
07 Conservation — Consolider les dispositifs de conservation, protéger les écosystèmes forestiers et réduire la pression sur les ressources naturelles.

*(Feuille de route 2026-2027, sections III et V.)* Chaque page priorité : finalité → objectifs → projets associés →
territoires → effets attendus → résultats **vérifiés** (vides tant que rien n'est validé en base).

### Gouvernance — titre « Un projet d'État, porté avec de multiples acteurs »

Schéma (composant accessible, pas une image) : Présidence de la République (vision et impulsion présidentielle) →
Bureau du Conseiller spécial du Chef de l'État en charge du Couloir Vert Kivu-Kinshasa (coordination stratégique et
institutionnelle · suivi et évaluation) → Mise en œuvre dans le cadre du partenariat public-privé : **ICCN**
(établissement public en charge du Couloir Vert) et **Fondation Virunga** (partenaire privé chargé de la gestion et du
développement) → Administrations et autorités territoriales · Communautés locales et peuples autochtones · Partenaires et investisseurs.
Mention : « Schéma éditorial simplifié des fonctions et des acteurs, et non organigramme juridique officiel. Sources :
booklet, pages 12 à 17 ; décret, article 8 ; ordonnance du 23 mars 2026. »
Message central : « Une vision portée au sommet de l'État. Une coordination stratégique assurée par le Bureau du
Conseiller spécial. Une mise en œuvre dans le cadre d'un partenariat public-privé de l'ICCN et de la Fondation Virunga.
Un objectif commun : faire du Couloir Vert un levier de paix, de prospérité et de préservation pour la République
Démocratique du Congo. » + les quatre niveaux de gouvernance de la feuille de route : stratégique, interinstitutionnel,
technique et central, territorial et participatif (contenus en base `institutional_content`, section `governance`).

### Participer — Communautés locales : « Les communautés au cœur du développement »

Le Couloir Vert Kivu-Kinshasa place les communautés locales et les peuples autochtones au cœur de sa mise en œuvre. La
participation communautaire, le respect des droits préexistants, le Consentement libre, informé et préalable et les
mécanismes de partage des bénéfices constituent des principes directeurs du programme. Les investissements et les projets
de développement doivent contribuer à l'amélioration des conditions socio-économiques des populations locales, tout en
garantissant la préservation des ressources naturelles.

Blocs : Comprendre ses droits · Participer aux consultations · Découvrir les projets locaux · Formuler une préoccupation ·
Mécanisme de gestion des plaintes · Questions fréquentes. ⚠️ Le mécanisme de plaintes reste **désactivé** (« Contenu à
valider ») tant qu'il n'est pas relié à un mécanisme institutionnel opérationnel (section `complaint-config` en base).

### Participer — Investisseurs : « Investir dans l'économie verte » (sur-titre : OPPORTUNITÉS ÉCONOMIQUES)

Le Couloir Vert Kivu-Kinshasa offre un cadre de développement économique fondé sur la valorisation responsable des
ressources naturelles, la création d'emplois et l'intégration territoriale. Il vise à mobiliser les investissements dans
des activités productives compatibles avec les objectifs de conservation et de développement socio-économique des
communautés locales. Boutons : Découvrir les opportunités · Consulter le cadre juridique (→ /documentation).
Secteurs : énergies renouvelables, transformation agro-industrielle, logistique, systèmes financiers, autres activités
compatibles avec l'économie verte. Présenter les mesures incitatives **sans** laisser entendre qu'elles sont automatiques
ni que l'appel général à projets est déjà ouvert.

## Carte interactive (`/territoires`)

Filtres : provinces et ETD, énergie, transformation agro-industrielle, logistique, formation, aires protégées, projets
communautaires. Clic → fiche (infos territoriales, objectifs, statut des projets, actualités locales).
Mention : tracés indicatifs, limites officielles à utiliser. **Aucune localisation sensible de sécurité publiée.**

## Actualités et espace presse

Fusion Médias + Articles (déjà fait — conserver). Filtres priorité / province / type. Exemples de sujets éditoriaux à
proposer **comme brouillons** uniquement (jamais publiés automatiquement) : « Une vision intégrée du développement
durable » ; « De la production locale aux chaînes de valeur agro-industrielles » ; « La RN4 et le fleuve Congo : deux axes
structurants » ; « Comprendre le Consentement libre, informé et préalable ».
Les annonces de réalisations datées (électrification, formation, infrastructures) restent en relecture tant qu'elles ne
sont pas rapprochées des rapports d'exécution.

## Documentation et transparence

Catégories (déjà dans `documentCategories`) : Cadre juridique · Cadre institutionnel · Législation · Planification
stratégique · Présentation institutionnelle · Études techniques · Économie verte · Rapports.

Documents **déjà prêts** dans `seed-documents/` (publiés automatiquement au build Vercel par `scripts/add-documents.mjs`
— ne pas les recréer à la main) :
- Décret n°25/04 du 15 janvier 2025 — Cadre juridique
- Ordonnance n°26/025 du 23 mars 2026 — Cadre institutionnel
- Loi n°24/020 du 30 décembre 2024 (modifiant la loi n°14/003 relative à la conservation de la nature) — Législation
- Ordonnance-loi n°26/016 du 7 septembre 2026 portant régime juridique du marché du carbone — Législation
- Booklet institutionnel du Couloir Vert Kivu-Kinshasa — Présentation institutionnelle

En attente d'autorisation de publication (ne pas créer de fiche) : Feuille de route 2026-2027, Étude de création,
Étude de développement économique.

Tableau de bord public : chaque indicateur affiche valeur cible, valeur constatée, date de mise à jour, source validée.

## Référentiel du vocabulaire (à privilégier)

Paix · Développement · Nature ; Relier l'Est et l'Ouest par un développement économique durable ; instrument stratégique
de l'État ; aire protégée à vocation de réserve communautaire ; corridor économique et écologique intégré ; intégration
territoriale ; économie verte ; stabilisation durable des territoires ; valorisation durable des ressources naturelles ;
RDC, Pays Solution ; infrastructures structurantes ; coordination stratégique et institutionnelle ; phase pilote ;
Consentement libre, informé et préalable (CLIP) ; communautés locales et peuples autochtones ; transparence et
redevabilité ; participation communautaire ; partage des bénéfices.

## Ordre de travail (un commit par étape, message en français)

1. **Conformité** : terminologie, références juridiques, citations, `assistant-content.json` régénéré, tests du vocabulaire interdit.
2. **Identité et architecture** : palette/typo, menu, accueil, métadonnées (title/description/og) de chaque route.
3. **Actions** : pages des 7 priorités, territoires, gouvernance.
4. **Participation et transparence** : espaces communautés / investisseurs, documentation, tableau de bord.
5. **Rayonnement** : espace presse, préparation multilingue (FR/EN, emplacements lingala/swahili), performance mobile.

Après chaque étape : `npm run lint && npm test && npm run build`. À la fin, liste-moi ce qui reste « Contenu à valider ».

## Contrôle final

```sh
grep -rniE "transfrontalier|initiative régionale|investissez dans la forêt|décret présidentiel|CLPE|6 provinces|Paix · Développement · Préservation|Nature · Développement · Stabilité" src
```
→ ne doit rien renvoyer.
