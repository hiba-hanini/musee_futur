# Musée du Futur — POC Web dynamique prêt pour RAG

> **Explorez le passé. Imaginez le futur.**

Proof of Concept (POC) d'un musée numérique immersif développé avec **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **PostgreSQL / Supabase**, **Supabase Auth**, **Supabase Storage** et préparé pour l'indexation vectorielle **pgvector**.

> **Note importante sur les données :** Toutes les expositions, œuvres, dates prospectives et archives présentées dans le jeu de démonstration sont des **fictions spéculatives** créées pour ce POC. Elles ne constituent pas des faits historiques réels.

---

## 1. Stack technique

- **Frontend :** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons.
- **Backend :** Next.js Server Actions (`app/admin/actions.ts`) et API Routes (`app/api/health`, `app/api/exhibitions`, `app/api/documents`).
- **Base de données :** PostgreSQL via Supabase + extension `pgvector`.
- **Authentification :** Supabase Auth (`@supabase/ssr`, session HTTP-only vérifiée via `proxy.ts` et dans chaque Server Action).
- **Stockage de fichiers :** Supabase Storage (buckets `museum-media` pour les visuels et `museum-documents` pour les fichiers PDF/TXT).
- **Validation :** Zod côté serveur et contraintes/triggers PostgreSQL.

---

## 2. Structure modulaire du projet

```text
├── app/
│   ├── page.tsx                     # Page d'accueil immersive
│   ├── exhibitions/
│   │   ├── page.tsx                 # Catalogue des expositions (recherche & filtres)
│   │   └── [slug]/page.tsx          # Détail d'une exposition, œuvres & documents
│   ├── artifacts/[id]/page.tsx      # Fiche détaillée d'une œuvre
│   ├── admin/
│   │   ├── page.tsx                 # Console administrateur protégée
│   │   ├── login/page.tsx           # Authentification Supabase Auth
│   │   └── actions.ts               # Server Actions CRUD & upload
│   └── api/                         # API Routes Next.js
├── components/
│   ├── admin/                       # CRUD Expositions, Œuvres & Documents
│   ├── layout/                      # Navbar, Footer, bannière de configuration
│   ├── motion/                      # Animations légères au scroll (Reveal)
│   ├── museum/                      # Cartes & filtres éditoriaux
│   └── ui/                          # Primitives UI réutilisables (style shadcn)
├── lib/
│   ├── supabase/                    # Clients browser, server, service-role, auth
│   ├── services/                    # Logique métier, accès Supabase, validateurs Zod
│   ├── document-processing/         # Pipeline documentaire (étapes 1-2 actives, 3-5 prêtes)
│   └── rag/                         # Module RAG réservé et non implémenté (étapes 6-9)
├── supabase/
│   ├── migrations/                  # Migrations SQL (schéma, pgvector, RLS, Storage)
│   └── seed.sql                     # Données de démonstration (4+ expositions, 12+ œuvres)
├── types/                           # Types TypeScript & typage Base Supabase
└── proxy.ts                         # Garde Next.js 16 pour /admin/*
```

---

## 3. Base de données & Sécurité

### Tables créées (`supabase/migrations/20261203000001_initial_schema.sql`)

1. **`exhibitions`** : `id`, `title`, `slug` (unique), `description`, `cover_image_url`, `category`, `status` (`draft` | `published` | `archived`), `created_at`, `updated_at`.
2. **`artifacts`** : `id`, `exhibition_id` (FK `ON DELETE CASCADE`), `title`, `description`, `category`, `historical_period`, `image_url`, `metadata` (`JSONB`), `created_at`, `updated_at`.
3. **`documents`** : `id`, `exhibition_id` (nullable FK), `artifact_id` (nullable FK), `title`, `description`, `file_url`, `file_type` (`pdf` | `txt`), `content` (nullable), `processing_status`, `created_at`, `updated_at`.
   - Contrainte `CHECK` imposant qu'au moins `exhibition_id` ou `artifact_id` soit renseigné.
   - Trigger `validate_document_associations()` vérifiant que si les deux sont renseignés, l'œuvre appartient bien à l'exposition sélectionnée.
4. **`document_chunks`** : `id`, `document_id` (FK), `chunk_index`, `content`, `metadata` (`JSONB`), `embedding` (`VECTOR(1536)` nullable), `created_at`.
   - Extension `pgvector` activée + index HNSW `idx_document_chunks_embedding_hnsw` prêt pour la recherche cosinus.

### Sécurité RLS & Storage (`supabase/migrations/20261203000002_rls_and_storage.sql`)

- Le public (`anon`) peut uniquement lire les expositions `published`, leurs œuvres et leurs documents associés.
- Les opérations d'écriture (`INSERT`, `UPDATE`, `DELETE`) et la lecture des brouillons/archives sont réservées aux utilisateurs authentifiés (`public.is_museum_admin()`).
- Deux buckets Storage sont créés : `museum-media` (images, max 10 Mo) et `museum-documents` (PDF/TXT, max 20 Mo).

---

## 4. Installation et lancement

### Prérequis

- Node.js 20+ (Node 22 recommandé par `@supabase/supabase-js`)
- Un projet [Supabase](https://supabase.com) (ou Supabase CLI en local)

### Étape 1 : Installer les dépendances

```bash
npm install
```

### Étape 2 : Configurer les variables d'environnement

Copiez `.env.example` vers `.env.local` :

```bash
cp .env.example .env.local
```

Renseignez les variables suivantes :

```env
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-cle-anon
SUPABASE_SERVICE_ROLE_KEY=votre-cle-service-role
ADMIN_EMAILS=
```

- Ne préfixez **jamais** `SUPABASE_SERVICE_ROLE_KEY` par `NEXT_PUBLIC_`.
- Si `ADMIN_EMAILS` est vide, tout compte présent dans **Supabase Auth** peut se connecter sur `/admin/login`. Si vous renseignez une liste d'emails séparés par des virgules, seuls ces comptes sont autorisés.

### Étape 3 : Appliquer les migrations et charger les données de démonstration

Dans le **SQL Editor** de votre projet Supabase (ou via `supabase db push`) :

1. Exécutez `supabase/migrations/20261203000001_initial_schema.sql`
2. Exécutez `supabase/migrations/20261203000002_rls_and_storage.sql`
3. Exécutez `supabase/seed.sql`

### Étape 4 : Créer un compte administrateur

Dans **Supabase Dashboard → Authentication → Users**, créez un utilisateur (email + mot de passe) pour accéder à `/admin/login`.

### Étape 5 : Lancer l'application

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) pour le musée public et [http://localhost:3000/admin](http://localhost:3000/admin) pour la console d'administration.

### Scripts disponibles

```bash
npm run typecheck   # Vérification TypeScript
npm run lint        # Vérification ESLint
npm test            # Suite de tests Vitest
npm run build       # Build de production Next.js
```

---

## 5. Préparation de la future architecture RAG (Phase 2)

Conformément au périmètre du POC, le chatbot RAG et la génération d'embeddings ne sont **pas implémentés ni simulés** :

| Étape | Statut | Emplacement |
| :--- | :--- | :--- |
| 1. Upload & validation serveur | Opérationnelle | `lib/services/validators.ts`, `app/admin/actions.ts` |
| 2. Stockage Supabase Storage & DB | Opérationnelle | `lib/services/storage.ts`, `lib/document-processing/pipeline.ts` |
| 3. Extraction du texte brut | Prévue v2 | `extractDocumentText()` dans `lib/document-processing/pipeline.ts` |
| 4. Découpage en chunks | Prévue v2 | `splitTextIntoChunks()` dans `lib/document-processing/pipeline.ts` |
| 5. Stockage PostgreSQL des chunks | Prévue v2 | Table `public.document_chunks` prête |
| 6. Génération des embeddings | Prévue v2 | `generateChunkEmbeddings()` dans `lib/rag/index.ts` |
| 7. Indexation vectorielle pgvector | Schéma prêt | Extension `vector` + index HNSW créés en SQL |
| 8. Recherche sémantique | Prévue v2 | `searchSemanticChunks()` dans `lib/rag/index.ts` |
| 9. Récupération de contexte LLM | Prévue v2 | `buildRagPromptContext()` dans `lib/rag/index.ts` |
