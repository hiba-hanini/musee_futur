#!/usr/bin/env python3
import argparse
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

import openpyxl


ROOT = Path(__file__).resolve().parent.parent
WORKBOOK = ROOT / "Corpus_Musee_Reussites_Humanite_Fusionne-v4.xlsx"
ENV_FILE = ROOT / ".env.local"


def read_env_file(path):
    values = {}
    if not path.exists():
        return values
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip().strip("\"'")
    return values


ENV = read_env_file(ENV_FILE)


def env(name):
    import os

    return os.environ.get(name) or ENV.get(name)


def slugify(value):
    value = (
        value.lower()
        .replace("œ", "oe")
        .replace("æ", "ae")
    )
    value = "".join(
        char for char in value if ord(char) < 128 or char.isalpha()
    )
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")


def sheet_records(workbook, name):
    rows = workbook[name].iter_rows(values_only=True)
    headers = [str(value).strip() if value is not None else "" for value in next(rows)]
    records = []
    for row in rows:
        if not any(value is not None for value in row):
            continue
        record = {
            headers[index]: "" if value is None else str(value).strip()
            for index, value in enumerate(row)
        }
        records.append(record)
    return records


def load_corpus():
    workbook = openpyxl.load_workbook(WORKBOOK, data_only=True)
    return {
        "exhibitions": sheet_records(workbook, "Expositions"),
        "objects": sheet_records(workbook, "Objets"),
        "documents": sheet_records(workbook, "Documents"),
        "chunks": sheet_records(workbook, "Extraits_RAG"),
    }


def public_image_url(path):
    return "/" + path.relative_to(ROOT / "public").as_posix()


def find_object_image(external_id):
    candidates = sorted(
        (ROOT / "public" / "images").glob(f"salle*/{external_id}_*")
    )
    primary_images = [
        path for path in candidates if not path.stem.endswith("_variante")
    ]
    selected_images = primary_images or candidates
    if len(selected_images) > 1:
        raise RuntimeError(
            f"Plusieurs images principales trouvées pour {external_id}."
        )
    return public_image_url(selected_images[0]) if selected_images else None


def find_exhibition_image(external_id):
    path = ROOT / "public" / "images" / "salles_photos" / f"{external_id}.webp"
    if not path.is_file():
        raise FileNotFoundError(f"Image de salle introuvable pour {external_id}: {path}")
    return public_image_url(path)


def parse_period(period):
    years = [int(value) for value in re.findall(r"\d{4}", period)]
    if len(years) >= 2:
        return years[0], years[-1]
    if years:
        return years[0], years[0]
    return 2006, 2046


def reality_label(status):
    normalized = (status or "").strip().lower()
    if any(marker in normalized for marker in ("imaginaire", "fiction", "prévision")):
        return "Fiction 2046"
    if "réel" in normalized:
        return "Réel"
    return "Statut à vérifier"


def document_reality_label(row):
    explicit = row.get("Statut de réalité", "").strip()
    if explicit in ("Réel", "Fiction 2046", "Statut à vérifier"):
        return explicit
    publication_date = row.get("Date de publication", "")
    year = int(publication_date[:4]) if publication_date[:4].isdigit() else 0
    return "Fiction 2046" if year > 2026 else "Réel"


def rest_request(method, path, data=None):
    supabase_url = env("NEXT_PUBLIC_SUPABASE_URL")
    service_key = env("SUPABASE_SERVICE_ROLE_KEY")
    if not supabase_url or not service_key:
        raise RuntimeError(
            "NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis."
        )

    body = None
    headers = {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
        "Content-Type": "application/json",
    }
    if data is not None:
        body = json.dumps(data).encode("utf-8")
        headers["Prefer"] = "return=representation"

    request = urllib.request.Request(
        f"{supabase_url.rstrip('/')}/rest/v1/{path}",
        data=body,
        headers=headers,
        method=method,
    )
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            payload = response.read()
            return json.loads(payload) if payload else []
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Supabase REST {error.code}: {detail}") from error


def rest_get(path):
    return rest_request("GET", path)


def rest_insert(table, data):
    return rest_request("POST", table, data)


def rest_update(table, filters, data):
    return rest_request("PATCH", f"{table}?{filters}", data)


def gemini_embeddings(texts):
    api_key = env("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY est requis pour indexer les extraits.")

    url = (
        "https://generativelanguage.googleapis.com/v1beta/"
        "models/gemini-embedding-001:batchEmbedContents"
        f"?key={urllib.parse.quote(api_key)}"
    )
    requests = []
    for text in texts:
        requests.append({
            "model": "models/gemini-embedding-001",
            "content": {"parts": [{"text": text}]},
            "taskType": "RETRIEVAL_DOCUMENT",
            "outputDimensionality": 1536,
        })

    for attempt in range(6):
        request = urllib.request.Request(
            url,
            data=json.dumps({"requests": requests}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=180) as response:
                payload = json.loads(response.read())
            break
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", errors="replace")
            if error.code == 429 and attempt < 5:
                delay = 10 * (attempt + 1)
                print(
                    f"Quota Gemini atteint. Nouvelle tentative dans {delay}s "
                    f"({attempt + 1}/5)...",
                    file=sys.stderr,
                )
                time.sleep(delay)
                continue
            raise RuntimeError(f"Gemini embeddings {error.code}: {detail}") from error
    else:
        raise RuntimeError("Échec Gemini après les reprises sur quota.")

    embeddings = payload.get("embeddings", [])
    if len(embeddings) != len(texts):
        raise RuntimeError(
            f"Gemini a retourné {len(embeddings)} embeddings pour {len(texts)} extraits."
        )
    return [embedding["values"] for embedding in embeddings]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Écrire réellement les données dans Supabase.",
    )
    args = parser.parse_args()

    corpus = load_corpus()
    print(
        "Corpus détecté : "
        f"{len(corpus['exhibitions'])} expositions, "
        f"{len(corpus['objects'])} objets, "
        f"{len(corpus['documents'])} documents, "
        f"{len(corpus['chunks'])} extraits RAG"
    )

    object_images = {
        row["ID objet"]: find_object_image(row["ID objet"])
        for row in corpus["objects"]
    }
    missing_object_images = sorted(
        external_id for external_id, image_url in object_images.items() if not image_url
    )
    print(
        f"Images d'objets détectées : "
        f"{len(object_images) - len(missing_object_images)}/{len(object_images)}"
    )
    if missing_object_images:
        print(
            "Images absentes (illustration générique conservée) : "
            + ", ".join(missing_object_images),
            file=sys.stderr,
        )

    exhibition_images = {
        row["ID exposition"]: find_exhibition_image(row["ID exposition"])
        for row in corpus["exhibitions"]
    }
    print(f"Photos de salles détectées : {len(exhibition_images)}")

    if not args.apply:
        print("Mode aperçu uniquement. Relancer avec --apply pour importer.")
        return

    existing_exhibitions = rest_get("exhibitions?select=id,slug,title")
    exhibition_by_external = {}
    exhibition_by_slug = {row["slug"]: row for row in existing_exhibitions}

    for row in corpus["exhibitions"]:
        external_id = row["ID exposition"]
        title = row["Nom de la salle"]
        era_start, era_end = parse_period(row["Période couverte"])
        record_slug = slugify(title)
        is_speculative = "fiction" in row["Type"].lower()
        payload = {
            "title": title,
            "slug": record_slug,
            "description": row["Description (texte de salle)"],
            "cover_image_url": exhibition_images[external_id],
            "category": row["Thématique"],
            "status": "published",
            "era_start": era_start,
            "era_end": era_end,
            "zone_code": title,
            "is_speculative": is_speculative,
            "map_x": 50,
            "map_y": 50,
        }
        existing = exhibition_by_slug.get(record_slug)
        if existing:
            rest_update(
                "exhibitions",
                f"id=eq.{existing['id']}",
                payload,
            )
            exhibition_id = existing["id"]
        else:
            created = rest_insert("exhibitions", payload)
            exhibition_id = created[0]["id"]
        exhibition_by_external[external_id] = exhibition_id

    print(f"Expositions synchronisées : {len(exhibition_by_external)}")

    existing_artifacts = rest_get("artifacts?select=id,title,exhibition_id")
    artifact_by_external = {}
    artifact_ids_by_title = {
        (row["title"], row["exhibition_id"]): row["id"]
        for row in existing_artifacts
    }

    for row in corpus["objects"]:
        external_id = row["ID objet"]
        exhibition_id = exhibition_by_external[row["ID exposition"]]
        title = row["Nom de l'objet / œuvre"]
        year = row["Année"] or "Période non indiquée"
        metadata = {
            "corpus_external_id": external_id,
            "inventors": row["Inventeur(s) / organisme"],
            "country": row["Pays"],
            "status": row["Statut"],
            "reality_label": reality_label(row["Statut"]),
            "why_success": row["Pourquoi c'est une réussite"],
            "fun_fact": row["Le saviez-vous ? (fun fact)"],
            "source_document_ids": [
                value for value in re.split(r"[;,\s]+", row["Documents sources (ID)"]) if value
            ],
            "keywords": [
                value.strip()
                for value in row["Mots-clés"].split(",")
                if value.strip()
            ],
            "wikipedia_search": row["Recherche Wikipédia FR"],
            "image_credit": row["Crédit / licence de l'image (à compléter)"],
        }
        payload = {
            "exhibition_id": exhibition_id,
            "title": title,
            "description": row["Cartel (texte affiché au public)"],
            "category": row["Statut"] or "Objet documentaire",
            "historical_period": year,
            "image_url": object_images[external_id] or "/images/hero-museum.svg",
            "metadata": metadata,
        }
        existing_id = artifact_ids_by_title.get((title, exhibition_id))
        if existing_id:
            rest_update("artifacts", f"id=eq.{existing_id}", payload)
            artifact_id = existing_id
        else:
            created = rest_insert("artifacts", payload)
            artifact_id = created[0]["id"]
        artifact_by_external[external_id] = artifact_id

    print(f"Objets synchronisés : {len(artifact_by_external)}")

    existing_documents = rest_get("documents?select=id,title,exhibition_id")
    document_by_external = {}
    document_ids_by_title = {row["title"]: row["id"] for row in existing_documents}

    object_exhibition_by_document = {}
    for row in corpus["objects"]:
        exhibition_id = exhibition_by_external[row["ID exposition"]]
        for document_id in re.split(r"[;,\s]+", row["Documents sources (ID)"]):
            if document_id:
                object_exhibition_by_document.setdefault(document_id, exhibition_id)

    document_reality_by_external = {
        row["ID doc"]: document_reality_label(row)
        for row in corpus["documents"]
    }

    for row in corpus["documents"]:
        external_id = row["ID doc"]
        title = row["Titre"]
        exhibition_id = object_exhibition_by_document.get(external_id)
        source_url = row["Source (URL)"].strip()
        pdf_url = row["PDF disponible (lien)"].strip()
        document_reality = document_reality_by_external[external_id]
        file_url = source_url or pdf_url
        file_type = "pdf" if ".pdf" in file_url.lower() else "txt"
        source_description = (
            f"Source : {source_url}"
            if source_url
            else "Source : Aucune source externe ; scénario fictif du musée."
            if document_reality == "Fiction 2046"
            else "Source : non renseignée dans le classeur."
        )
        payload = {
            "exhibition_id": exhibition_id,
            "artifact_id": None,
            "title": title,
            "description": row["Résumé (reformulé)"],
            "file_url": file_url,
            "file_type": file_type,
            "content": (
                f"{title}\nID source corpus : {external_id}\n"
                f"Statut de réalité : {document_reality}\n"
                f"Auteur / organisme : {row['Auteur / organisme']}\n"
                f"Thématique : {row['Thématique']}\n"
                f"Résumé : {row['Résumé (reformulé)']}\n"
                f"Mots-clés : {row['Mots-clés']}\n"
                f"Fiabilité : {row['Fiabilité (A/B/C)']}\n"
                f"{source_description}"
            ),
            "processing_status": "uploaded",
            "embedding_provider": None,
            "embedding_model": None,
            "embedding_dimension": None,
        }
        existing_id = document_ids_by_title.get(title)
        if existing_id:
            rest_update("documents", f"id=eq.{existing_id}", payload)
            document_id = existing_id
        else:
            created = rest_insert("documents", payload)
            document_id = created[0]["id"]
        document_by_external[external_id] = document_id

    print(f"Documents synchronisés : {len(document_by_external)}")

    chunks_by_document = {}
    existing_chunks = rest_get(
        "document_chunks?select=id,document_id,metadata,embedding&limit=10000"
    )
    chunk_ids_by_external = {}
    embedded_chunk_ids = set()
    for row in existing_chunks:
        metadata = row.get("metadata") or {}
        external_id = metadata.get("corpus_external_id")
        if external_id:
            chunk_ids_by_external[external_id] = row["id"]
        if external_id and row.get("embedding"):
            embedded_chunk_ids.add(row["id"])

    new_chunk_rows = []
    for row in corpus["chunks"]:
        external_id = row["ID extrait"]
        document_id = document_by_external.get(row["ID doc"])
        if not document_id:
            continue
        metadata = {
            "corpus_external_id": external_id,
            "object_external_id": row["ID objet"],
            "document_external_id": row["ID doc"],
            "reality_label": document_reality_by_external[row["ID doc"]],
            "information_type": row["Type d'info"],
            "embedding_provider": "gemini",
            "embedding_model": "gemini-embedding-001",
            "embedding_dimension": 1536,
        }
        existing_id = chunk_ids_by_external.get(external_id)
        payload = {
            "document_id": document_id,
            "chunk_index": int(external_id.replace("X", "")) - 1,
            "content": row["Information clé (reformulée, prête pour le RAG)"],
            "metadata": metadata,
        }
        if existing_id:
            rest_update("document_chunks", f"id=eq.{existing_id}", payload)
            chunk_id = existing_id
        else:
            created = rest_insert("document_chunks", payload)
            chunk_id = created[0]["id"]
        chunks_by_document.setdefault(document_id, []).append((chunk_id, payload))

    synchronized_chunk_count = sum(
        len(chunks) for chunks in chunks_by_document.values()
    )
    all_chunks = [
        (chunk_id, payload)
        for chunks in chunks_by_document.values()
        for chunk_id, payload in chunks
        if chunk_id not in embedded_chunk_ids
    ]
    print(f"Extraits RAG synchronisés : {synchronized_chunk_count}")

    for offset in range(0, len(all_chunks), 8):
        batch = all_chunks[offset:offset + 8]
        embeddings = gemini_embeddings([row["content"] for _, row in batch])
        for (chunk_id, _), embedding in zip(batch, embeddings):
            rest_update(
                "document_chunks",
                f"id=eq.{chunk_id}",
                {"embedding": embedding},
            )
        print(
            f"Embeddings générés : {min(offset + len(batch), len(all_chunks))}/"
            f"{len(all_chunks)}",
            flush=True,
        )
        time.sleep(1)

    document_ids = set()
    for chunks in chunks_by_document.values():
        if chunks:
            document_ids.add(chunks[0][1]["document_id"])

    for document_id in document_ids:
        rest_update(
            "documents",
            f"id=eq.{document_id}",
            {
                "processing_status": "indexed",
                "embedding_provider": "gemini",
                "embedding_model": "gemini-embedding-001",
                "embedding_dimension": 1536,
            },
        )

    print("Import terminé.")
    print(
        f"Résultat attendu : 9 expositions, 119 objets, "
        f"148 documents, {synchronized_chunk_count} extraits synchronisés."
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"Erreur : {error}", file=sys.stderr)
        sys.exit(1)
