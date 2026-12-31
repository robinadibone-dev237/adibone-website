# adibone-ts.com

Site corporate Adibone Technology Services (France) et Adibone Technology Services Africa.
Next.js (App Router, TypeScript, rendu statique + ISR) et Sanity (Studio embarqué sur `/studio`).

## Démarrer

```bash
cp .env.example .env.local   # renseigner NEXT_PUBLIC_SANITY_PROJECT_ID
npm install
npm run dev
```

Ou toute la pile dans Docker, comme sur le serveur : `docker compose up --build` (version de production, sans rechargement à chaud).

Outils (voir l'onboarding développeur) : Node LTS, VS Code avec les extensions recommandées de `.vscode/` (Prettier au save, ESLint auto-fix, fins de ligne LF).

Avant chaque pull request : `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run build`. La CI GitHub (`.github/workflows/ci.yml`) relance les mêmes étapes.

Git : GitHub Flow. Une branche par tâche (`feat/…`, `fix/…`, `chore/…`), commits `type(scope): résumé`, pull request vers `main`, squash & merge. Pas de push direct sur `main`.

- Site France : http://localhost:3000/fr
- Site Africa : http://africa.localhost:3000/fr (Chrome et Edge résolvent `*.localhost` sans configuration)
- Studio : http://localhost:3000/studio

Sans `NEXT_PUBLIC_SANITY_PROJECT_ID`, le site s'affiche avec des contenus vides : utile pour travailler la mise en page.

## Routage langues et entités

| URL publique | Route interne |
|---|---|
| `adibone-ts.com/fr/expertises/ia-et-conformite` | `/france/fr/expertises/ia-et-conformite` |
| `africa.adibone-ts.com/en/expertise/ai-and-compliance` | `/africa/en/expertise/ai-and-compliance` |

- `src/middleware.ts` : redirige `/` vers la langue détectée (cookie, puis navigateur), puis réécrit vers l'entité selon le sous-domaine.
- `src/i18n/config.ts` : langues et segments d'URL traduits. Ajouter une langue = l'ajouter ici et dans `sanity.config.ts`.
- `src/lib/entity.ts` : résolution de l'entité à partir du nom d'hôte.

## Contenu (Sanity)

- Projet : **Adibone website**, ID `hb6xkla7`, dataset `production` (public en lecture), organisation « Adibone Technology Services » (`o1mbcanid`).
- Gestion : https://www.sanity.io/manage/project/hb6xkla7
- CORS autorisés : `localhost:3000`, `africa.localhost:3000`, `adibone-ts.com`, `africa.adibone-ts.com`, `staging.adibone-ts.com`.
- Contenu de départ importé le 16/12/2026 (67 documents) ; le token d'import a été supprimé.

Un document par langue, reliés par `@sanity/document-internationalization`.
Chaque document a un champ « Displayed on » (France, Africa, ou vide pour les deux).

| Type | Usage |
|---|---|
| `homePage` | Hero, chiffres clés |
| `service` | 6 lignes de service (Expertise) |
| `industry` | 3 secteurs |
| `story` | Client stories (nom et logo bloqués sans accord écrit du client) |
| `article`, `author` | Blog Insights |
| `job` | Offres d'emploi France et Africa |
| `page` | About, Contact, Legal, Careers, page Africa |
| `entitySettings` | Coordonnées et identifiants légaux de chaque entité (non traduit) |

### Contenu de départ (import unique)

[scripts/seed.ts](scripts/seed.ts) crée 67 documents dans les 3 langues, avec leurs liens de traduction :
réglages des 2 entités, page d'accueil, 6 services, 3 secteurs, pages À propos / Contact / Carrières,
confidentialité / cookies / accessibilité, et le CEO comme auteur (photo comprise).
Les textes sont ceux que le site affiche déjà en repli ; les rubriques « enjeux / offre / méthode »
des services et secteurs restent vides, à rédiger par les experts.

```bash
npm run seed -- --dry-run   # aperçu dans seed-preview.json, rien n'est envoyé
npm run seed                # crée les documents manquants, ne touche jamais aux existants
npm run seed -- --force     # remplace les documents importés (écrase les modifications !)
```

Prérequis dans `.env.local` : `NEXT_PUBLIC_SANITY_PROJECT_ID` et `SANITY_API_WRITE_TOKEN`
(Sanity → API → Tokens, rôle Editor). Supprimer le token une fois l'import fait.

### Slugs imposés par le menu

Le mega-menu ([src/lib/navigation.ts](src/lib/navigation.ts)) pointe vers des slugs fixes.
Dans Sanity, chaque service et chaque secteur doit utiliser exactement ces slugs, sinon le lien du menu tombe en 404.

| Service | EN | FR | ES |
|---|---|---|---|
| IA et conformité | `ai-and-compliance` | `ia-et-conformite` | `ia-y-cumplimiento` |
| Paiements et sécurité des données | `payments-and-data-security` | `paiements-et-securite-des-donnees` | `pagos-y-seguridad-de-datos` |
| Développement sur mesure | `custom-development` | `developpement-sur-mesure` | `desarrollo-a-medida` |
| Conseil et architecture | `consulting-and-architecture` | `conseil-et-architecture` | `consultoria-y-arquitectura` |
| Espace de travail et cloud | `workspace-and-cloud` | `espace-de-travail-et-cloud` | `espacio-de-trabajo-y-nube` |
| Matériel et infogérance | `hardware-and-it-outsourcing` | `materiel-et-infogerance` | `hardware-y-externalizacion-it` |

| Secteur | EN | FR | ES |
|---|---|---|---|
| Banque et finance | `banking-and-finance` | `banque-et-finance` | `banca-y-finanzas` |
| Entreprises et PME | `businesses-and-smes` | `entreprises-et-pme` | `empresas-y-pymes` |
| Secteur public, ambassades et ONG | `public-sector` | `secteur-public` | `sector-publico` |

## Branches, revue et CI/CD

Gitflow (`feature/<nom>` → `develop` → `main`), revue des pull requests et déploiement automatique
sur Vercel après le build et les tests : [docs/workflow-git.md](docs/workflow-git.md).

## Déploiement (VPS OVH)

Procédure complète de mise en ligne, dans l'ordre : [docs/mise-en-ligne.md](docs/mise-en-ligne.md).
Vérification automatique après la bascule : `npm run check:live`.

```bash
docker build -t adibone-website --build-arg NEXT_PUBLIC_SANITY_PROJECT_ID=xxx --build-arg NEXT_PUBLIC_SITE_URL=https://adibone-ts.com .
docker run -d -p 3000:3000 --env-file .env.production adibone-website
```

Le reverse proxy (HTTPS) sert `adibone-ts.com` et `africa.adibone-ts.com` vers le même conteneur, en conservant l'en-tête `Host`.

## Formulaires et emails

- `POST /api/quote` (devis) et `POST /api/apply` (candidature, CV joint à l'email, jamais stocké).
- Anti-spam sans captcha : champ piège, durée minimale de saisie, 5 envois / 10 min par IP.
- Sans JavaScript, le formulaire poste quand même et reçoit une page de confirmation simple.
- Destinataires : `MAIL_TO_FRANCE` / `MAIL_TO_AFRICA` selon le site, copie à l'autre entité si `MAIL_CC_ALL=true`.
- Sans `SMTP_*` : emails affichés dans la console en dev, refusés (502) en production.

## Tests navigateurs et accessibilité

`e2e/` (Playwright), lancés par la CI sur le build de production, dans Chrome, Firefox, Safari (WebKit)
et deux profils de téléphone :

- toutes les pages fixes dans les 3 langues (200, un seul h1), 404, redirections WordPress (301/410),
  site Afrique, en-têtes de sécurité ;
- menu, changement de langue, validation du formulaire de devis, aucune erreur JavaScript ;
- audit WCAG 2.1 AA automatique (axe-core) de chaque modèle de page : toute anomalie grave fait échouer la CI.

En local, avec le serveur de dev lancé et Edge déjà installé (pas de téléchargement de navigateurs) :
`$env:E2E_BASE_URL="http://localhost:3000"; $env:E2E_CHANNEL="msedge"; npm run test:e2e`.
L'audit automatique ne couvre qu'une partie du WCAG : clavier et lecteur d'écran restent à vérifier à la main.

## Revalidation Sanity

Sanity → API → Webhooks : URL `https://adibone-ts.com/api/revalidate`, POST, create/update/delete,
projection `{_type}`, secret = `SANITY_REVALIDATE_SECRET`. Filet de sécurité : rafraîchissement horaire.

## Aperçu des brouillons

Studio → onglet **Aperçu** : le site avec les brouillons, à côté de l'éditeur, rafraîchi à chaque modification.
Un bandeau « Aperçu des brouillons » s'affiche en bas de page, avec un lien pour quitter l'aperçu.
Prérequis : `SANITY_API_READ_TOKEN` sur le serveur (sanity.io/manage → API → Tokens → rôle **Viewer**).
Sans ce jeton, l'aperçu répond 501 et le site public fonctionne normalement.
Limite : l'aperçu s'ouvre sur le site France (même domaine que le Studio).

## Mesure d'audience

Matomo sans cookie (exemption CNIL), chargé seulement si `NEXT_PUBLIC_MATOMO_URL` et `NEXT_PUBLIC_MATOMO_SITE_ID`
sont renseignés au build. Bandeau d'information (pas de recueil de consentement) et bouton de refus sur la page Cookies.
Côté serveur Matomo : activer l'anonymisation IP (2 octets) et une conservation ≤ 25 mois.

## Sauvegardes et surveillance

- **Sauvegarde Sanity** (`.github/workflows/sanity-backup.yml`) : export complet (documents + images) chaque nuit,
  chiffré (AES-256, `gpg`), gardé 30 jours dans les artefacts GitHub Actions. Secrets à créer dans le repo :
  `SANITY_BACKUP_TOKEN` (jeton Sanity rôle Viewer) et `BACKUP_PASSPHRASE` (aussi rangée hors de GitHub).
  Restaurer : télécharger l'artefact, puis
  `gpg -d sanity-AAAA-MM-JJ.tar.gz.gpg > backup.tar.gz` et `npx sanity dataset import backup.tar.gz production --replace`.
- **Surveillance** (`.github/workflows/uptime.yml`) : les pages clés sont testées toutes les 15 minutes ; en cas de panne,
  GitHub envoie un email « workflow failed ». Adresses dans la variable de repo `MONITOR_URLS` (staging par défaut).

## Reste à faire

- [x] Mega-menu (sous-entrées Expertise et Industries), tiroir mobile
- [x] Templates détaillés : service, secteur, story, article, offre d'emploi (à valider avec du vrai contenu Sanity)
- [x] Pages About (ancres `#history`, `#leadership`, `#partners`) et Careers (ancres `#france`, `#africa`)
- [x] Formulaire de devis (anti-spam, envoi aux deux entités), bouton WhatsApp (site Africa)
- [x] Filtres des client stories (service, secteur, pays) et catégories du blog
- [x] Candidature avec CV
- [x] Sélecteur de langue sur les pages de détail via les traductions Sanity
- [x] Revalidation à la demande (webhook Sanity)
- [x] Redirections 301 et 410 depuis l'ancien WordPress ([src/lib/legacy.ts](src/lib/legacy.ts), détail dans [docs/recherche-benchmark.md](docs/recherche-benchmark.md))
- [x] Pages légales (mentions, confidentialité, cookies, accessibilité), bandeau d'information, Matomo sans cookie
- [x] Données structurées Organization, Article, JobPosting ; sitemap et robots.txt par domaine
- [x] Polices de la charte auto-hébergées (@fontsource + next/font/local)
- [ ] Mentions légales : SIREN/RCS, forme juridique, capital, TVA à saisir dans « Entity settings » (France et Africa)
- [ ] Coordonnées Africa (adresse, téléphone, email, WhatsApp) dans « Entity settings »
- [ ] Relecture juridique des textes de repli de [src/lib/legal-content.ts](src/lib/legal-content.ts)
- [ ] Logo SVG officiel
- [ ] Lighthouse mobile ≥ 90 sur les pages clés
