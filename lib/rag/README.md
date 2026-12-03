# Module `lib/rag` (Réservé — Non implémenté)

Ce répertoire accueillera le futur moteur **Retrieval-Augmented Generation (RAG)** du Musée du Futur lors de la phase 2.

Conformément au périmètre du POC :
- Le chatbot IA et la génération d'embeddings ne sont **pas encore implémentés** et ne sont **pas simulés**.
- L'extension `pgvector`, la table `public.document_chunks` (`embedding VECTOR(1536)`) et l'index HNSW sont déjà en place dans PostgreSQL (`supabase/migrations/20261203000001_initial_schema.sql`).
- Les interfaces TypeScript (`types.ts`) et points d'extension (`index.ts`) permettent de brancher ultérieurement les étapes 6 à 9 sans refactorisation du reste de l'application.
