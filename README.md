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
- `src/pages/[...path].astro` : génération des pages de contenu statiques.
- `src/layouts/`, `src/components/`, `src/styles/` : structure et design.
- `public/assets/` : photographie du pic de Bugarach (Vassil, CC0, https://commons.wikimedia.org/wiki/File:Pech_de_Bugarach_27072014_03.jpg), versions WebP et favicon.
- `scripts/check-build.mjs` : vérification des pages, liens/ressources internes, effectifs du corpus et génération Pagefind.
- `dist/` : version construite, Le dossier est régénéré par `npm run build`.

## Avant indexation

Le nom « Sylvain Durif » ne signifie pas approbation ou autorisation. La bannière et les mentions éditoriales indiquent le statut non officiel du portail. Les résumés sont des paraphrases, pas des citations, et les repères issus du corpus doivent être confirmés à l'écoute des originaux. Les traductions sont à relire. Les liens vers les documents externes et les aperçus vidéo ne garantissent ni leur disponibilité ni leurs droits. Aucune adresse courriel de l'intéressé ou d'un tiers n'est publiée et aucun formulaire de collecte n'est actif. Le portail ne prétend pas représenter une candidature ou une organisation.

**Tests locaux effectués :** compilation statique, typage Astro, indexation Pagefind dans les trois langues, intégrité du corpus, liens internes. Ces tests ne remplacent pas un examen éditorial des sources, une vérification visuelle dans les navigateurs, ou un audit de sécurité/performances.

## Bibliothèque et référencement — édition du 26 décembre 2026

La bibliothèque propose les notices des auteurs, les ouvrages et les traditions, avec accès aux éditions historiques, textes consultables et PDF. Les notes et contrôles s'appuient sur le corpus fourni : une mention dans le corpus n'établit pas la lecture d'un ouvrage ni la véracité des affirmations. Les livres sous droits ne sont pas réhébergés. Un seul extrait PDF est inclus localement : Arnold Wion, *Lignum Vitae* (1595), p. 307–311, numérisation Universitätsbibliothek Paderborn (2017), CC BY 4.0 (source et licence liées depuis la fiche Malachie). Les autres PDF sont accessibles sur les sites des détenteurs ou bibliothèques. Certains ouvrages modernes sont uniquement documentés par leur notice. Les liens externes peuvent changer.

En production, définir `PUBLIC_SITE_URL=https://durif.theophile.systems` et, après relecture, `PUBLIC_INDEXING=true`. Les déploiements Preview restent en noindex. Les pages de recherche et d'erreur ainsi que les fiches d'identification incertaine restent en noindex. Le sitemap n'annonce que les pages indexables et contient les liens linguistiques et les dates de modification des contenus actualisés. Après redéploiement, soumettre https://durif.theophile.systems/sitemap.xml dans Google Search Console (propriété de domaine theophile.systems ou préfixe d'URL https://durif.theophile.systems/). Aucun changement de DNS n'est nécessaire si le domaine est déjà vérifié. Google reste libre de choisir les pages indexées.

## Édition 1.2 : catalogue et entretien continu

### Organisation des données
- `src/content/authors.json` : 30 profils et relations aux identifiants stables de la bibliothèque.
- `src/content/bibliography.json` : 49 fiches autonomes, avec liens d'auteur, références associées et horodatages existants. Les anciennes ancres de la bibliothèque sont conservées.
- `src/content/milestones.json` : dates historiques sourcées. La chronologie incorpore également les dates de publication des entretiens et nouvelles parutions.
- `src/content/updates.json` : sources récemment repérées ; vérifier et lire/écouter les originaux avant promotion vers le corpus. Une publication signalée par un index secondaire n'est pas une confirmation de son contenu.
- `src/lib/release.ts` : version éditoriale et date de dernière mise à jour, à avancer lorsqu'une mise à jour réelle est publiée.
- Trois flux RSS : `/rss.xml`, `/en/rss.xml`, `/es/rss.xml`.
- `public/assets/social/` : 30 images Open Graph 1 200 × 630 localisées. Génération optionnelle via `python scripts/make-social.py` (Pillow et polices ; aucune dépendance au build).

### Veille documentaire sur Windows (PowerShell 7)

Le script utilise `yt-dlp` en mode métadonnées uniquement. Il ne télécharge pas les vidéos ni les MP3, ne crée aucun verbatim et ne modifie pas les fichiers publiés. Il recherche les publications par nom et sur la chaîne publique indiquée dans l'entretien LEGEND. La recherche est un échantillon, pas un inventaire exhaustif de YouTube ou des autres réseaux. Elle peut échouer en raison des limites d'accès du service.

```powershell
Set-Location "C:\mycode\02-Experimental\Sylvain_Durif\Durif-Vercel"
npm run watch:test
npm run watch:durif
npm run audit:links
```

Le script essaie automatiquement le `yt-dlp.exe` de Media-STT (s'il existe), sinon celui du PATH.
Pour choisir un autre exécutable, définir `$env:DURIF_YTDLP` avec son chemin absolu.
Les résultats se trouvent dans `.durif-maintenance\watch-queue.json` et `watch-queue.csv`. Le rapport `watch-last-run.json` distingue les échecs de requête des recherches réussies. Les entrées déjà connues sont écartées et les statuts éditoriaux conservés. Le fichier `link-audit.json` contient le contrôle HTTP HEAD des sources publiques. Les réponses HTTP 2xx ne prouvent ni la conformité, ni le contenu, ni la licence ; un refus, timeout ou 404 doit être vérifié manuellement avant de supprimer un lien. Ces fichiers de maintenance sont exclus de Git et de Vercel.

### Option : veille automatique quotidienne
La tâche ci-dessous s'exécute à 09 h sous le compte Windows connecté, sans droits administrateur. Elle écrit seulement les fichiers de veille locaux, sans commit ni push et sans téléchargement de média. Exécuter d'abord la commande manuelle avec succès.

```powershell
$repo = "C:\mycode\02-Experimental\Sylvain_Durif\Durif-Vercel"
$taskName = "Durif-Veille-Documentation"
$node = (Get-Command node.exe -ErrorAction Stop).Source
$action = New-ScheduledTaskAction -Execute $node -Argument ('"' + (Join-Path $repo 'scripts\watch.mjs') + '"') -WorkingDirectory $repo
$trigger = New-ScheduledTaskTrigger -Daily -At 9am
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
if (-not (Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue)) {
    Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Principal $principal -Description "Veille documentaire Durif, métadonnées uniquement"
}
```

Supprimer la planification si nécessaire avec `Unregister-ScheduledTask -TaskName "Durif-Veille-Documentation"`.

### Processus éditorial
1. Examiner la file de veille et confirmer le média, la date, l'identité de l'intervenant, la provenance et l'accessibilité.
2. Ajouter une source contrôlée dans `updates.json`, sans prétendre avoir entendu son contenu.
3. Utiliser Media-STT pour les médias auxquels on a accès et dont on a le droit de traiter le contenu ; corriger et contrôler les repères à l'écoute.
4. Ajouter les résumés traduits, minutages et références dans le corpus ; retirer l'entrée en attente correspondante, faire avancer la date éditoriale, compiler et relire.
5. Après validation seulement, pousser via le BAT Théophile Systems. L'indexation reste activée en production et les sitemaps/RSS sont générés avec les changements.

Analytics conserve sa configuration : uniquement production, pas de mesure des pages de recherche ni des pages d'erreur, paramètres et fragments retirés des URL de mesure.

## Édition documentaire 1.3 — 27 décembre 2026

- 16 publications analysées (7 inédites dans le corpus, 33 passages supplémentaires), dates de publication issues des métadonnées récupérées lors de la collecte locale. Les anciennes routes 001–009 sont inchangées. Les articles distinguent entretiens, immersion et déclarations courtes.
- `src/content/entities.json` : 30 notices de l’index, 94 liens vers les résumés horodatés. Chaque notice contient une catégorie, une description trilingue, une liste de passages existants, des références et des liens vers les notions connexes. `src/lib/encyclopedia.ts` construit seulement des relations valides. Routes : `/index-encyclopedique/`, `/en/encyclopedia/`, `/es/enciclopedia/`.
- 5 références bibliographiques supplémentaires (dont une identification maintenue non indexée), 1 profil auteur supplémentaire. Les références en lecture n’impliquent pas que Durif en ait lu l’intégralité. Les affirmations paranormales, médicales, institutionnelles et conspirationnistes sont distinguées des faits documentés.
- Deux vidéos non transcrites restent dans les nouvelles parutions ou les signalements en attente (HTTP 403 ; absence de parole détectée). Les deux captations de Montauban et l’article du Parisien sont des liens externes de contexte ; les captations font l’objet de restrictions de réutilisation.
- Les transcriptions intégrales et fichiers de correction restent hors du dépôt public. Aucun audio ou verbatim complet n’est incorporé au site. Les minutages et locuteurs sont issus des transcriptions automatiques et attendent une réécoute.
- Veille : le correctif local du 27 décembre remplace `ytsearchdate` par `ytsearch` et utilise le module Python lorsque disponible. Ce patch éditorial ne remplace pas `scripts/watch.mjs`.
