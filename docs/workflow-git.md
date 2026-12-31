# Travailler sur le site : branches, revue et déploiement

Ce document s'adresse au développeur et à la personne qui relit et valide (le responsable). Il décrit le
chemin d'une modification, du code jusqu'au site en ligne.

## Les branches (Gitflow)

| Branche           | À quoi elle sert                                   | Créée depuis | Fusionnée dans      | Déployée automatiquement sur           |
| ----------------- | -------------------------------------------------- | ------------ | ------------------- | -------------------------------------- |
| `main`            | ce qui est **en ligne**                            | —            | —                   | **production** (une fois activée)      |
| `develop`         | ce qui a été **relu et accepté**, en test          | `main`       | `main`              | **staging** (sites de test)            |
| `feature/<nom>`   | **une** tâche (`feature/formulaire-contact`)       | `develop`    | `develop`           | un **aperçu** propre à la pull request |
| `hotfix/<nom>`    | une correction **urgente** de la production        | `main`       | `main` et `develop` | un aperçu, puis la production          |

Noms en minuscules, mots séparés par des tirets, en français ou en anglais : `feature/page-carrieres`,
`hotfix/lien-mentions-legales`. Une branche = une tâche. Pas de branche créée depuis une autre branche
`feature/` : on part toujours de `develop` (sinon le travail n'arrive jamais sur `develop`).

## Le chemin d'une modification

1. **Le développeur** crée la branche depuis `develop` à jour :
   ```bash
   git checkout develop && git pull
   git checkout -b feature/<nom>
   ```
2. Il travaille, puis pousse la branche et ouvre une **pull request vers `develop`** :
   ```bash
   git push -u origin feature/<nom>
   gh pr create --base develop
   ```
3. **La CI se lance** sur la pull request (voir plus bas). Elle met en ligne un **aperçu** des deux
   sites : le lien apparaît dans la pull request (« View deployment »).
4. **Le responsable relit** la pull request : le code (onglet « Files changed ») et l'aperçu. Il
   commente, ou demande des changements (« Request changes »), ou accepte (« Approve »).
5. Quand la CI est verte et la revue acceptée, **le responsable fusionne** (« Squash and merge »).
   `develop` part alors automatiquement sur le **staging** :
   - France : https://adibone-test.vercel.app
   - Africa : https://adibone-africa-test.vercel.app
6. Il **teste** le staging.
7. Quand tout `develop` est validé : une pull request **`develop` → `main`** (« mise en production »),
   relue et fusionnée par le responsable. `main` part sur la **production**.

Personne ne pousse directement sur `develop` ni sur `main` : tout passe par une pull request.

## La CI/CD (GitHub Actions)

Fichier : [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). Trois étapes ; chacune ne démarre
que si la précédente a réussi. Si une étape échoue, **rien n'est déployé**.

| Étape      | Ce qu'elle fait                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------- |
| **build**  | installation, lint, mise en forme du code, construction du site (Next.js), vérification des types |
| **test**   | tests de bout en bout et d'accessibilité (Playwright + axe) dans 5 navigateurs, sur ce build      |
| **deploy** | déploiement sur Vercel des deux sites (France et Africa)                                          |

| Événement                            | Déploiement                                              |
| ------------------------------------ | -------------------------------------------------------- |
| pull request vers `develop` / `main` | aperçu (adresse temporaire, dans la pull request)        |
| fusion dans `develop`                | staging                                                  |
| fusion dans `main`                   | production, **seulement si `PRODUCTION_DEPLOY` = `true`** |

Les déploiements automatiques propres à Vercel sont coupés (`vercel.json` : `git.deploymentEnabled`
à `false`) : c'est la CI qui déploie, après les tests.

## Mise en place (une seule fois)

À faire par le développeur, dans cet ordre, **avant** de fusionner la pull request qui ajoute ce
fonctionnement (sinon le staging n'est plus mis à jour).

1. **Vercel → Account Settings → Tokens** : créer un jeton « github-actions » (portée : l'équipe du
   projet, expiration : 1 an). Il ne s'affiche qu'une fois : le coller directement à l'étape 2, jamais
   dans un chat, un e-mail ou le code.
2. **GitHub → dépôt → Settings → Secrets and variables → Actions → Secrets** :
   | Secret                     | Valeur                                                                      |
   | -------------------------- | --------------------------------------------------------------------------- |
   | `VERCEL_TOKEN`             | le jeton de l'étape 1                                                       |
   | `VERCEL_ORG_ID`            | Vercel → Team Settings → General → « Team ID »                              |
   | `VERCEL_PROJECT_ID_FRANCE` | Vercel → projet `adibone-test` → Settings → General → « Project ID »        |
   | `VERCEL_PROJECT_ID_AFRICA` | Vercel → projet du site Africa de test → Settings → General → « Project ID » |
3. **GitHub → Settings → General → Default branch** : choisir `develop`. Les nouvelles pull requests
   visent alors `develop` d'elles-mêmes.
4. **GitHub → Settings → Rules → Rulesets** (ou « Branches ») : protéger `main` et `develop` :
   pull request obligatoire, 1 approbation, CI verte obligatoire (« build », « test »), pas de push
   direct, pas de suppression. Tant que le développeur est seul sur le dépôt, il ne peut pas approuver
   sa propre pull request : activer l'approbation obligatoire quand le responsable a accès.
5. **GitHub → Settings → Environments** : `preview`, `staging` et `production` sont créés au premier
   déploiement. Sur `production` : « Required reviewers » = le responsable (la production attend son
   accord), et « Deployment branches » = `main` seulement.

## Le jour où la production est activée

L'hébergeur de production n'est pas encore choisi (OVH ou Vercel Pro, voir `docs/mise-en-ligne.md`).
Si c'est Vercel :

1. Créer les deux projets Vercel de production (France et Africa), avec leurs variables d'environnement
   (tableau de `docs/mise-en-ligne.md`).
2. GitHub → Settings → Environments → `production` → **Environment secrets** :
   `VERCEL_PROJECT_ID_FRANCE` et `VERCEL_PROJECT_ID_AFRICA` des projets **de production** (ils
   remplacent ceux du staging pour cet environnement seulement).
3. GitHub → Settings → Secrets and variables → Actions → **Variables** : `PRODUCTION_DEPLOY` = `true`.

Si c'est un serveur OVH, l'étape `deploy` de `main` sera remplacée par un déploiement vers ce serveur.

## En cas d'urgence (hotfix)

```bash
git checkout main && git pull
git checkout -b hotfix/<nom>
# corriger, puis :
gh pr create --base main
```

Après la fusion dans `main`, ouvrir aussi une pull request `main` → `develop` pour que `develop`
garde la correction.
