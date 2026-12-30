# Mise en ligne de adibone-ts.com

Date visée : **15 janvier 2027**. Ce document suit l'ordre des opérations. Cocher au fur et à mesure.
Les valeurs secrètes (mots de passe, jetons) ne s'écrivent **jamais** ici ni dans le code : ce dépôt est public.

## 1. Décisions et éléments à obtenir avant de commencer

Rien de la suite ne peut se faire sans ces points.

- [ ] **Hébergement de production** (décision du DG) :
  - **VPS OVH** (cahier des charges §8) : conteneur Docker derrière un reverse proxy HTTPS, voir le README ;
  - ou **Vercel Pro** (le plan gratuit Hobby interdit l'usage commercial).

  Le choix change aussi les textes légaux : `host` dans `src/lib/legal-content.ts` (aujourd'hui « OVH SAS ») et le paragraphe « Destinataires » de la politique de confidentialité (« OVHcloud, France »). Si c'est Vercel (société américaine), il faut aussi revoir le paragraphe « Transferts hors de l'Union européenne ».
- [ ] **Accès DNS** du domaine `adibone-ts.com` (zone OVH).
- [ ] **Messagerie Zoho** : un compte d'envoi (par exemple `site@adibone-ts.com`) et son mot de passe d'application SMTP.
- [ ] **Adresse email Africa**, pour `MAIL_TO_AFRICA`. Sans elle, les demandes Africa partent vers la France.
- [ ] **Mentions légales**, dans le Studio, « Entity settings » France et Africa : forme juridique, capital, SIREN/RCS, TVA et directeur de la publication.
- [ ] **Relecture par le DG** des textes FR/EN/ES : expertises, applications mobiles, pages légales et leurs descriptions.
- [ ] **Matomo** : l'adresse de l'instance et l'identifiant du site. Sinon, la mesure d'audience reste désactivée, ce qui ne gêne rien.

## 2. Une semaine avant (J-7)

- [ ] Baisser le TTL des enregistrements DNS `adibone-ts.com`, `www` et `africa` à 300 s, pour que la bascule soit rapide et réversible.
- [ ] Noter les enregistrements DNS actuels (ancien WordPress), pour pouvoir revenir en arrière.
- [ ] Préparer les variables d'environnement de production (tableau ci-dessous).
- [ ] Sanity → API → **CORS origins** : ajouter `https://adibone-ts.com` et `https://africa.adibone-ts.com`, avec « Allow credentials » pour le Studio.
- [ ] Sanity → API → **Webhooks** : créer un 2ᵉ webhook (le 1ᵉʳ sert le staging), avec un **nouveau secret**.
  - URL : `https://adibone-ts.com/api/revalidate`
  - méthode POST, événements create/update/delete, projection `{_type}`
- [ ] Faire un build de production avec ces variables, et tester sur l'adresse technique du serveur avant le DNS.

### Variables de production

| Variable | Production | Remarque |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | `hb6xkla7` | |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` | |
| `NEXT_PUBLIC_SITE_URL` | `https://adibone-ts.com` | au build (Docker : `--build-arg`) |
| `NEXT_PUBLIC_AFRICA_HOST` | `africa.adibone-ts.com` | au build |
| `SANITY_API_READ_TOKEN` | jeton **Viewer** | aperçu des brouillons |
| `SANITY_REVALIDATE_SECRET` | secret du **2ᵉ** webhook | pas celui du staging |
| `SMTP_HOST` / `SMTP_PORT` | `smtp.zoho.eu` / `465` | |
| `SMTP_USER` / `SMTP_PASS` | compte Zoho d'envoi | |
| `MAIL_FROM` | `"Adibone website <site@adibone-ts.com>"` | |
| `MAIL_TO_FRANCE` / `MAIL_TO_AFRICA` | boîtes de réception | |
| `NEXT_PUBLIC_WHATSAPP_AFRICA` | numéro +237… | si absent des Entity settings |
| `NEXT_PUBLIC_MATOMO_URL` / `_SITE_ID` | si Matomo | au build |
| `NEXT_PUBLIC_NOINDEX` | **absente** | `1` = site invisible de Google |
| `FORMS_DEMO` | **absente** | `1` = les demandes sont perdues |

## 3. Le jour J

Dans cet ordre :

1. [ ] **Supprimer le contenu d'exemple** (11 documents `sample-*` et leurs images) :
   `npx.cmd sanity exec scripts/samples.ts --with-user-token -- --remove`
   Vérifier aussi qu'aucun article de test ne reste dans le Studio.
2. [ ] **Déployer la production** avec les variables ci-dessus, **sans** `NEXT_PUBLIC_NOINDEX` ni `FORMS_DEMO`.
3. [ ] **Basculer le DNS** : `adibone-ts.com`, `www.adibone-ts.com` et `africa.adibone-ts.com` vers le nouveau serveur.
4. [ ] **Certificats HTTPS** actifs pour les trois noms. `www` doit rediriger vers `adibone-ts.com`.
5. [ ] **Lancer la vérification automatique** :
   `npm run check:live`
   Tout doit être ✓ : pages, indexation autorisée, sitemap, HTTPS, en-têtes de sécurité, anciennes adresses WordPress et Sanity sans exemples. Corriger chaque ✗ avant de continuer.
6. [ ] **Tester les formulaires pour de vrai** :
   - une demande de devis sur chaque site, France et Africa ;
   - une candidature avec un CV.
   Vérifier la réception dans les bonnes boîtes.
7. [ ] **Publier une petite modification** dans le Studio et vérifier qu'elle apparaît en moins d'une minute (2ᵉ webhook).
8. [ ] **Surveillance** : dans GitHub, Settings → Secrets and variables → Actions → Variables, mettre `MONITOR_URLS` à :
   `https://adibone-ts.com/fr https://adibone-ts.com/fr/contact https://africa.adibone-ts.com/fr`
   Puis lancer « Uptime » à la main une fois.
9. [ ] **Google Search Console** : ajouter `adibone-ts.com` et `africa.adibone-ts.com`, puis envoyer chaque `sitemap.xml`.
10. [ ] **Staging** : le garder avec `NEXT_PUBLIC_NOINDEX=1`, pour qu'il ne fasse jamais concurrence au vrai site.

## 4. Après la mise en ligne

- **J+1** :
  - pas d'email « workflow failed » de la surveillance ;
  - la sauvegarde Sanity de la nuit a réussi (onglet Actions) ;
  - le formulaire a bien reçu les demandes de test.
- **J+7** :
  - Search Console : pages indexées et erreurs 404 ;
  - Lighthouse mobile sur l'accueil, le contact et une expertise (objectif ≥ 90) ;
  - remettre le TTL DNS à sa valeur normale.
- **Retour arrière** (en cas de problème grave) : remettre les enregistrements DNS notés à J-7. Le contenu Sanity n'est pas touché par la bascule.
