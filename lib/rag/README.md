# Module `lib/rag`

Le moteur **Retrieval-Augmented Generation (RAG)** du Musée du Futur utilise :

- Gemini `gemini-embedding-001` via `@google/genai` pour indexer les documents et vectoriser les questions en 1536 dimensions ;
- Supabase PostgreSQL et pgvector (`VECTOR(1536)`) pour la recherche sémantique ;
- Groq (`qwen/qwen3.8-27b`) pour toutes les générations de texte.

La configuration des fournisseurs est centralisée dans `config.ts`. Après une migration ou une modification du modèle d'embeddings, réindexez tous les documents depuis `/admin/ai` : des vecteurs de modèles différents ne doivent pas être mélangés.

Pour (re)générer le document d'inventaire à partir des données Supabase et indexer ses chunks, lancez `npm run ingest:museum-inventory` avec les variables Supabase, `GEMINI_API_KEY` et `GROQ_API_KEY` configurées.
