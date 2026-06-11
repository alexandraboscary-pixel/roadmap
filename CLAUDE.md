# Roadmap

Application web collaborative de **roadmap produit** : une équipe propose des
fonctionnalités (« features »), les organise par module, les priorise et les
fait avancer dans un tableau de type Kanban. Chaque feature peut être commentée
et tout changement important est tracé dans un historique.

Ce fichier explique à Claude **le contexte du projet** et **la stack technique**.
Objectif prioritaire : le code doit être lu et compris par des étudiants qui
débutent en code. **Clarté avant élégance.**

---

## Contexte produit

### But de l'app

Donner à une équipe une vue claire de « ce qui est prévu, en cours, terminé ».
Les utilisateurs créent des features, les rangent dans des modules, leur donnent
une priorité et une difficulté, les assignent à quelqu'un, et les déplacent
entre les statuts. Les échanges se font via des commentaires, et l'historique
garde une trace des changements (changement de statut, etc.).

### Rôles

- `user` (défaut) : crée, commente, et fait avancer des features.
- `admin` : en plus, gère les modules et peut modérer (selon les règles RLS de
  la base). Le rôle est stocké dans `profiles.role`.

### Concepts (alignés sur la base Supabase existante)

- **Feature** : l'unité de la roadmap.
  - `status` (texte, défaut `to_do`) : les colonnes du Kanban. Valeurs utilisées :
    `to_do`, `in_progress`, `done`. **Ne pas inventer d'autres valeurs sans
    vérifier la base.**
  - `priority` (texte, défaut `medium`) : `low`, `medium`, `high`.
  - `difficulty` (entier, optionnel) : estimation d'effort.
  - `due_date` (date, optionnel) : échéance.
  - `user_id` : l'auteur de la feature. `assigned_to` : la personne en charge.
  - `module_id` : module de rattachement (optionnel).
- **Module** : un regroupement thématique (`name`, `color`).
- **Comment** : un message lié à une feature (`content` non vide).
- **Feature history** : journal en lecture seule des évènements sur une feature
  (`event_type`, `old_value`, `new_value`, `user_id`).
- **Profile** : le profil utilisateur, lié 1-1 à `auth.users` (`email`,
  `firstname`, `lastname`, `photo`, `role`).

### Pages attendues

- `/login` — connexion (et inscription) via Supabase Auth.
- `/` — **le tableau Roadmap** : Kanban par `status`, filtrable par module /
  priorité / personne assignée. Page principale, protégée (connexion requise).
- `/features/new` — créer une feature (formulaire react-hook-form + zod).
- `/features/[id]` — détail d'une feature : infos, commentaires, et historique.
- `/modules` — liste et gestion des modules (création/édition réservée aux admins).
- `/profile` — profil de l'utilisateur connecté (nom, photo).

Les routes applicatives (hors `/login`) supposent un utilisateur connecté ;
rediriger vers `/login` sinon.

---

## Stack

Tu génères du code en respectant **strictement** cette stack.

- **Framework** : Next.js (App Router, Server Components par défaut, `"use client"`
  uniquement quand nécessaire)
- **Langage** : TypeScript (strict mode). Pas de `any` ; si un type est vraiment
  impossible, `unknown` + narrowing, jamais `any`
- **UI** : React 19
- **Styling** : Tailwind CSS v4 (utility-first ; thème et tokens définis dans
  `globals.css` via `@theme`, pas de fichier de config JS ; pas de CSS modules ni
  styled-components)
- **Composants** : shadcn/ui (Radix UI + Tailwind). Utilise les composants
  existants avant d'en créer. Installe-les via `npx shadcn@latest add <component>`
- **Icônes** : lucide-react
- **Formulaires** : react-hook-form + zod
- **Données** : Supabase via `@supabase/ssr`
- **State serveur** : Server Actions (pas de React Query pour ces apps)

## Supabase

- La base Supabase **existe déjà** : tu la réutilises, tu ne la (re)crées pas.
  Projet : **Roadmap** (`sznqipgnhbmwqbsxajdc`, région `eu-west-3`).
- Avant d'écrire le moindre code de données, **lis le schéma existant** (via le
  MCP Supabase). **N'invente jamais de table ni de colonne.**
- **Aucune migration**, aucun `CREATE TABLE` / `ALTER TABLE`, aucun seed : tu ne
  modifies pas le schéma.
- Reprends **exactement** les noms de tables et de colonnes existants.
- Génère les types TypeScript à partir du schéma réel (`generate_typescript_types`
  via le MCP, ou des types strictement alignés sur les colonnes existantes) — pas
  de types inventés.
- **Deux clients séparés** : `createServerClient` côté serveur (lit les cookies) et
  `createBrowserClient` côté navigateur, rangés dans `lib/supabase/`.
- Lecture/écriture via Server Components et Server Actions par défaut.
- Clé anon côté client (protégée par RLS). Clé `service_role` **server-only**,
  jamais dans un bundle client.
- L'introspection du schéma passe par le MCP (outil de dev) ; le code applicatif
  lit et écrit toujours via `@supabase/ssr`.

### Schéma actuel (résumé — source de vérité = la base)

- `profiles(id, created_at, email, firstname, lastname, photo, role, updated_at)`
  — `id` → `auth.users.id`, `role` ∈ {`admin`, `user`}
- `modules(id, name, color, created_at, updated_at)`
- `features(id, created_at, title, description, status, priority, due_date,
  user_id, difficulty, assigned_to, updated_at, module_id)`
  — `user_id`/`assigned_to` → `profiles.id`, `module_id` → `modules.id`
- `comments(id, created_at, user_id, feature_id, content, updated_at)`
  — `content` doit être non vide
- `features_history(id, feature_id, event_type, old_value, new_value, user_id,
  created_at)`

Toutes les tables ont **RLS activé** : tester les accès en tant qu'utilisateur
connecté.

## Conventions

- **Structure** : `app/` pour les routes, `components/` pour le réutilisable,
  `lib/` pour les utilitaires
- Server Components par défaut ; passe en `"use client"` seulement pour
  l'interactivité (state, effects, event handlers). Garde ces composants client
  petits et en feuille de l'arbre
- Place un **commentaire en français** au-dessus de chaque `"use client"` qui
  explique pourquoi ce composant doit être client
- `cn()` (clsx + tailwind-merge) pour composer les classes conditionnelles
- Accessibilité : composants sémantiques, attributs ARIA quand pertinent

## Lisibilité (audience débutante)

- Privilégie la solution correcte la plus simple. Pas d'abstraction prématurée,
  fichiers courts
- Commentaires en français, sobres, qui expliquent le **pourquoi** plutôt que le
  **quoi**

## Ce que tu ne fais pas

- Pas de CSS inline arbitraire (un style inline n'est toléré que pour une valeur
  réellement dynamique, ex. une largeur calculée) ni de fichiers `.css` custom
  (sauf `globals.css`)
- Pas de librairie UI concurrente (Material UI, Chakra, etc.)
- Pas de valeur Tailwind arbitraire hors des tokens définis dans `globals.css`
- Pas de React Query ni de `fetch` client pour des données qu'un Server Component
  peut charger
