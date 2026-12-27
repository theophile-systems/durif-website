# Sylvain Durif — Paroles & perspectives

Portail documentaire indépendant, non officiel. Conception : Théophile Systems. 
Projet Astro statique prêt à déployer sur Vercel, sans base de données ni serveur applicatif. Le code et les contenus sont dissociés. L'intégration native à kOA, Konstellation ou Kristal n'est pas active : le portail n'en dépend pas.

## Démarrer sous Windows / PowerShell 7

Installer Node.js 24 LTS et Git si nécessaire.

```powershell
Set-Location C:\mycode\02-Experimental\Sylvain_Durif\Durif-Vercel
npm ci
npm run check
npm run build
npm run preview
```

Utiliser l'adresse locale affichée par Astro (habituellement http://localhost:4321).
Pour travailler sur le design, utiliser `npm run dev`. La recherche Pagefind est créée pendant le build ; pour la tester intégralement, utiliser `npm run build` suivi de `npm run preview`.

## Déploiement Vercel

1. Créer un dépôt GitHub privé ou public et y pousser les fichiers de ce projet, sans `node_modules` ni `dist`.
2. Vercel → Add New → Project → sélectionner ce dépôt.
3. Choisir ou conserver le preset **Astro**. `vercel.json` fixe l'installation (`npm ci`), la construction (`npm run build`) et le dossier de sortie (`dist`).
4. Sélectionner Node 24.x pour la construction.
5. Dans les variables d'environnement de production, définir `PUBLIC_SITE_URL` sur l'URL HTTPS exacte du domaine choisi. L'URL Vercel de production est utilisée comme solution de repli lorsque disponible.
6. Déployer. La configuration par défaut empêche l'indexation par les robots coopératifs, mais **n'est pas un contrôle d'accès**. Vérifier les sources, les droits de réutilisation des images, les textes, les traductions, la présentation indépendante et les liens. Pour permettre l'indexation, définir `PUBLIC_INDEXING=true` en production et redéployer. L'application produit les URL canoniques, les alternates linguistiques et le sitemap.
7. Associer éventuellement un domaine personnalisé dans Settings → Domains.

Aucune clé API, base de données, fonction serverless ou compte tiers n'est nécessaire à l'exécution. Les aperçus vidéo sont chargés auprès de YouTube ; ils dépendent de la disponibilité et des conditions de cette plateforme. Les vidéos s'ouvrent sur leur publication d'origine.

## Architecture du projet

- `src/content/interviews.json` : neuf références de vidéos et 38 passages avec ID, date, titre original, URL, minutage et reformulation française, anglaise, espagnole. 
- `src/content/bibliography.json` : 49 fiches, notes trilingues, liens et repères horodatés. Les trois statuts séparent les mentions attestées par le corpus, les lectures de contexte et les identifications à confirmer.
- `src/lib/release.ts` : date éditoriale affichée en tête de toutes les pages ; avancer la date uniquement pour une mise à jour réelle.
- `src/lib/copy.ts` : textes éditoriaux, cinq dossiers, repères, Elvita et bibliothèque, dans les trois langues.
- `src/lib/site.ts` : modèle, routes, dates, liens horodatés et mise en correspondance des dossiers.
- `src/pages/[...path].astro` : génération des 66 pages de contenu.
- `src/layouts/`, `src/components/`, `src/styles/` : structure et design.
- `public/assets/` : photographie du pic de Bugarach (Vassil, CC0, https://commons.wikimedia.org/wiki/File:Pech_de_Bugarach_27072014_03.jpg), versions WebP et favicon.
- `scripts/check-build.mjs` : vérification des pages, liens/ressources internes, effectifs du corpus et génération Pagefind.
- `dist/` : version construite, Le dossier est régénéré par `npm run build`.

## Avant indexation

Le nom « Sylvain Durif » ne signifie pas approbation ou autorisation. La bannière et les mentions éditoriales indiquent le statut non officiel du portail. Les résumés sont des paraphrases, pas des citations, et les repères issus du corpus doivent être confirmés à l'écoute des originaux. Les traductions sont à relire. Les liens vers les documents externes et les aperçus vidéo ne garantissent ni leur disponibilité ni leurs droits. Aucune adresse courriel de l'intéressé ou d'un tiers n'est publiée et aucun formulaire de collecte n'est actif. Le portail ne prétend pas représenter une candidature ou une organisation.

**Tests locaux effectués :** compilation statique, typage Astro, indexation Pagefind dans les trois langues, intégrité du corpus, liens internes. Ces tests ne remplacent pas un examen éditorial des sources, une vérification visuelle dans les navigateurs, ou un audit de sécurité/performances.

## Bibliothèque et référencement — édition du 26 décembre 2026

La bibliothèque propose les notices des auteurs, les ouvrages et les traditions, avec accès aux éditions historiques, textes consultables et PDF. Les notes et contrôles s'appuient sur le corpus fourni : une mention dans le corpus n'établit pas la lecture d'un ouvrage ni la véracité des affirmations. Les livres sous droits ne sont pas réhébergés. Un seul extrait PDF est inclus localement : Arnold Wion, *Lignum Vitae* (1595), p. 307–311, numérisation Universitätsbibliothek Paderborn (2017), CC BY 4.0 (source et licence liées depuis la fiche Malachie). Les autres PDF sont accessibles sur les sites des détenteurs ou bibliothèques. Certains ouvrages modernes sont uniquement documentés par leur notice. Les liens externes peuvent changer.

En production, définir `PUBLIC_SITE_URL=https://durif.theophile.systems` et, après relecture, `PUBLIC_INDEXING=true`. Les déploiements Preview restent en noindex. Les pages de recherche et d'erreur restent également en noindex. Le sitemap n'annonce que les pages indexables et contient les liens linguistiques et les dates de modification des contenus actualisés. Après redéploiement, soumettre https://durif.theophile.systems/sitemap.xml dans Google Search Console (propriété de domaine theophile.systems ou préfixe d'URL https://durif.theophile.systems/). Aucun changement de DNS n'est nécessaire si le domaine est déjà vérifié. Google reste libre de choisir les pages indexées.
