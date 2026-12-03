# Module `lib/document-processing`

Ce module structure la gestion documentaire du Musée du Futur en 5 étapes progressives :

1. **Upload & validation** *(implémenté)* — Vérification format (`pdf`/`txt`), taille maximale (20 Mo) et cohérence des liens exposition/œuvre.
2. **Stockage Supabase Storage** *(implémenté)* — Dépôt dans le bucket `museum-documents` et création de la fiche dans `public.documents`.
3. **Extraction du texte** *(prévu pour une prochaine version)* — Lecture PDF/TXT et remplissage de `documents.content`.
4. **Découpage en chunks** *(prévu pour une prochaine version)* — Segmentation avec fenêtre glissante et métadonnées.
5. **Stockage PostgreSQL** *(prévu pour une prochaine version)* — Insertion des segments dans `public.document_chunks` avant l'indexation RAG (`lib/rag/`).
