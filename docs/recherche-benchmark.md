# Recherche et benchmark (16 décembre 2026)

Analyse de l'ancien site adibone-ts.com, de capgemini.com/fr-fr (modèle éditorial imposé par le cahier des charges §4) et d'equatorial-os.com (inspiration UX).

## 1. Ancien site adibone-ts.com

### À reprendre (informations réelles)

| Élément | Valeur | Où dans le nouveau site |
|---|---|---|
| Adresse | 46 rue de l'Égalité, 92700 Colombes | Footer, Contact |
| Téléphones | +33 1 47 82 77 87 · +33 6 02 48 98 21 (l'ancien site écrivait « +331 », mal formaté) | Footer, Contact |
| Email | contact@adibone-ts.com | Footer, Contact |
| Horaires | Du lundi au vendredi, de 8 h à 18 h | Footer |
| LinkedIn | https://www.linkedin.com/company/adibone-technology-services/ | Footer |
| Facebook | https://www.facebook.com/Adibone-Technology-Services-102301084569947 | Footer |
| X (Twitter) | https://twitter.com/AdiboneTS | Footer |
| Signature | « think digitally » | Header, footer |
| Profil du CEO | Eric Pauwawe, ingénieur logiciel | Page À propos, section Direction |
| Technologies citées | Flutter, Spring Boot, JavaScript, Python, Node.js | Champ « Technologies » du service Développement sur mesure |

### À ne pas reprendre

- Textes du thème acheté : « Engitech », engitech@mail.com, engitech@oceanthemes.net, adresse à Seattle, numéro +1 800, « Over 10 years… » (faux : la société date de 2019).
- Barres « Développement web 80 % » et « Audit 70 % » : sans source.
- Le texte de la carte « Audit » décrit en réalité l'outsourcing (copier-coller).
- Logo « clicdev » sans contexte : à confirmer avec le CEO avant de l'afficher.

### URL indexées par Google (wp-sitemap.xml)

Le sitemap WordPress expose 37 URL, dont une majorité de contenu de démo du thème.
Traitement en place dans [src/lib/legacy.ts](../src/lib/legacy.ts) :

| Ancienne URL | Traitement |
|---|---|
| /contact, /a-propos, /services, /services/web-development, /services/mobile-development, /blog, /our-team | 301 vers la page française équivalente |
| /portfolio/* (12 projets de démo), /portfolio-category/*, /category/*, /tag/*, 3 articles de démo, /elements, /maintenance-page | 410 Gone, pour que Google les retire de l'index |
| /wp-login.php, /wp-admin, /xmlrpc.php, /feed | 410 Gone |

## 2. capgemini.com/fr-fr : ce qu'on reprend

| Modèle Capgemini | Adaptation Adibone | Statut |
|---|---|---|
| Mega-menu : chaque entrée ouvre un panneau avec titre, liens et « en savoir plus » | 5 entrées, panneau avec titre à gauche et liens à droite | Fait |
| Sélecteur « France \| FR » regroupant pays et langue | Bouton unique « France \| FR » : entité + langue | Fait |
| Accueil en blocs : à la une, incontournables, références clients, actualités, blog | Accroche, expertises, France/Afrique, références, chiffres, articles, appel à l'action | Fait (blocs références et articles affichés dès qu'il y a du contenu Sanity) |
| Recherche en surcouche avec suggestions | Recherche sur services, articles, références | Phase 2 (« Should ») |
| Mode sombre | Thème dérivé de la charte | Phase 2 (« Should ») |
| Footer dense : légal, accessibilité, cookies, réseaux | Footer avec les deux entités, expertises, secteurs, réseaux | Fait (liens cookies et accessibilité à ajouter avec les pages légales) |
| Ton : titres courts, verbe actif, sujet nommé (« Renault Group accélère… ») | À appliquer dans la rédaction des contenus | Consigne pour les rédacteurs |

## 3. equatorial-os.com : ce qu'on reprend et ce qu'on évite

Même stack que nous (Next.js App Router), police Manrope.

| Idée | Décision |
|---|---|
| Libellé de section avec petit carré (« ■ OUR PRODUCTS ») | Repris (classe `.eyebrow`, carré orange) |
| Cartes numérotées 01–06 avec icône | Repris pour les 6 lignes de service |
| Liens « LEARN MORE ↘ » soulignés | Repris (classe `.link-arrow`, soulignement animé) |
| Barre de progression de lecture en haut | Reprise (orange, sous le header) |
| Bouton retour en haut avec anneau de progression | Repris |
| Compteurs animés | Repris, mais la vraie valeur est dans le HTML. Sur equatorial-os.com, le HTML contient « 0+ » : c'est ce que voient Google et les visiteurs sans JavaScript |
| Header qui se compacte au scroll | Repris |
| Écran de chargement plein écran (logo + barre) | **Non repris** : il retarde l'affichage du contenu et pénaliserait le LCP, alors que le cahier des charges exige LCP < 2,5 s en 4G |
| Contenu masqué jusqu'à l'animation | **Non repris tel quel** : chez nous, le contenu est visible par défaut et n'est masqué qu'une fois le script chargé. Les animations sont coupées si le visiteur a demandé « réduire les animations » |
