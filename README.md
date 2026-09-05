# Zoe Stream — site + commandes

Site Next.js complet : landing page, connexion sans mot de passe (Supabase),
paiement (Stripe) et **panel admin de traitement des commandes** — aucune
génération automatique de codes, tout est validé à la main.

## Stack
- Next.js 14 (App Router) + Tailwind CSS
- Supabase (auth + base de données + notifications temps réel)
- Stripe (paiement)
- Déploiement : Vercel

## Fonctionnement

1. Le client paie via Stripe.
2. Le webhook Stripe crée un **ticket** dans la table `orders` (statut
   `en_attente`) — aucun accès n'est activé automatiquement.
3. L'admin ouvre `/admin/commandes` : une notification apparaît en temps
   réel dès qu'un nouveau ticket arrive (aucun rechargement de page requis).
4. L'admin saisit l'identifiant et le mot de passe Xtream à donner au client,
   clique "Envoyer au client" → le ticket passe en `traitee` et l'abonnement
   du client s'active avec ces identifiants.
5. Le client voit son statut évoluer sur `/dashboard` :
   "commande en cours de traitement" → puis ses identifiants une fois
   traitée.

## Mise en route

### 1. Installer les dépendances
```
npm install
```

### 2. Supabase
1. Créer un projet sur supabase.com
2. Aller dans l'éditeur SQL et exécuter `supabase/schema.sql`
   (crée les tables `profiles`, `orders`, `subscriptions`, les policies de
   sécurité, et active le temps réel sur `orders`)
3. Dans **Authentication > Providers**, activer "Email" (magic link)
4. Récupérer l'URL du projet et les clés dans **Project Settings > API**
5. Une fois que tu t'es inscrit sur le site avec ton propre compte, passe-toi
   admin depuis l'éditeur SQL :
   ```sql
   update public.profiles set is_admin = true where email = 'ton-email@exemple.com';
   ```

### 3. Stripe
1. Créer 4 produits (1 mois / 3 mois / 6 mois / 12 mois) avec un prix unique chacun
2. Copier les 4 `price_id` dans `.env.local`
3. Créer un endpoint webhook pointant vers `https://votre-domaine/api/webhook`,
   écoutant l'événement `checkout.session.completed`
4. Copier la clé secrète et le secret du webhook dans `.env.local`

### 4. Variables d'environnement
Copier `.env.example` en `.env.local` et remplir toutes les valeurs.

### 5. Lancer en local
```
npm run dev
```

- Site : http://localhost:3000
- Panel admin (une fois passé admin) : http://localhost:3000/admin/commandes

### 6. Déployer
Pousser sur GitHub puis importer le repo dans Vercel. Renseigner les mêmes
variables d'environnement dans les réglages du projet Vercel, et mettre à jour
`NEXT_PUBLIC_SITE_URL` avec le domaine final.

## Pages principales
- `/` — landing page (offres, chaînes, FAQ)
- `/login` — connexion par lien magique
- `/dashboard` — espace client (statut commande / abonnement)
- `/admin/commandes` — panel admin, réservé aux comptes `is_admin = true`

## À affiner selon tes besoins
- Notification par e-mail/Telegram en plus de la notification en temps réel
  dans le panel (peut se brancher sur l'insertion dans `orders` via une
  fonction Supabase Edge Function ou un webhook sortant).
- Historique / recherche dans les commandes traitées si le volume grossit.

## Convention de mise en page (pour les futures pages)

Toute nouvelle page authentifiée (dashboard, admin, futur espace client...)
doit utiliser :

- `<AppHeader>` (composant `components/AppHeader.tsx`) — en-tête cohérent
  avec le logo, extensible avec un slot à droite (bouton, badge, etc.)
- Le contenu principal centré avec `flex min-h-screen flex-col` sur le
  conteneur global et `flex-1 items-center justify-center` sur le `<main>`
  pour éviter qu'une carte de contenu reste collée en haut avec du vide
  en dessous sur les grands écrans
- Des paddings responsive systématiques : `px-4 py-... sm:px-6 sm:py-...`
- Pour les listes qui affichent plusieurs infos + un bouton (commandes,
  signalements, tarifs) : `flex-col sm:flex-row` pour empiler proprement
  sur mobile au lieu de comprimer le texte

Ces règles évitent le problème de mise en page vu sur `/dashboard` avant
correction (contenu plaqué en haut à gauche, grand vide en dessous).
