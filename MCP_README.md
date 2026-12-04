# Serveur MCP en ligne & Chatbot Gemini Sécurisé — Musée du Futur

Ce projet intègre un **serveur MCP (Model Context Protocol)** directement hébergé dans l'application web Next.js (`https://<votre-domaine>/api/mcp`) **et** utilisable en mode standalone (`server-mcp.ts`), branché sur les données réelles du **Musée du Futur** (`Supabase` + `pgvector RAG` + module `Info ou Intox ?`).

---

## 1. Architecture en ligne & temps réel

1. **Endpoint HTTP MCP intégré à Next.js (prêt pour déploiement en ligne sans port secondaire) :**
   - `POST /api/mcp` : Transport **Streamable HTTP** (`WebStandardStreamableHTTPServerTransport`), CORS actif, prêt pour Vercel / Render / VPS / tunnel HTTPS.
   - `GET /api/mcp/events` : Flux **SSE** (`EventSource`) temps réel écouté automatiquement par toutes les pages du site.
   - `GET /api/mcp/ephemeral` & `GET /api/mcp/health` : Expositions éphémères et statut du serveur.
2. **Mode standalone optionnel (`npm run mcp`) :**
   - [server-mcp.ts](file:///home/ensimag/Téléchargements/MASTER_AI/NUIT_INFO/musee_futur_pull/server-mcp.ts) réutilise exactement le même cœur [lib/mcp-core.ts](file:///home/ensimag/Téléchargements/MASTER_AI/NUIT_INFO/musee_futur_pull/lib/mcp-core.ts) sur `MCP_PORT` (`3001` par défaut).
3. **Chatbot Gemini MCP sécurisé intégré (`POST /api/mcp-chat` + bouton en bas à gauche) :**
   - Client MCP réel en JSON-RPC connecté à `/api/mcp` (ou `MCP_SERVER_URL`), pilotant le site en direct.

---

## 2. Les 6 outils MCP (lecture + actions + usage insolite)

| Outil MCP | Type | Paramètres principaux | Effet concret sur le site |
| :--- | :--- | :--- | :--- |
| `rechercher_archives_musee` | Lecture RAG + BDD | `requete`, `limite?` | Interroge `pgvector` RAG, les expositions publiées et les œuvres Supabase. |
| `ouvrir_faille_temporelle` | Lecture + **Action Live** | `annee` (`2006–2026`), `thematique?` | Bascule en direct vers `/timeline#annee-XXXX` et met le jalon en surbrillance. |
| `scenographier_exposition_ephemere` | **Action Sensible (confirmée)** | `titreExposition`, `annee`, `objetPhare`, `thematique`, `cartelScientifique`, `sourceUrl`, `confirmationHumaine` | Publie une carte badge `Éphémère IA` dans `/exhibitions` (sans toucher à Supabase), uniquement après confirmation humaine et URL HTTPS publique. |
| `auditer_paradoxe_temporel` | Audit + **Action Live** | `nomInnovation`, `anneeProposee`, `datePublicationSource` (`YYYY-MM-DD`) | Affiche la bannière animée **Alerte Paradoxe Temporel** en cas d'anachronisme. |
| `verifier_info_intox` | Analyse A2TS + **Action Live** | `texte`, `nomInnovation?`, `declencherAlerteSiIntox?` | Appelle le moteur strict Info ou Intox (score, incertitude, sources) et alerte si intox. |
| `declencher_defouloir_casse_musee` | **Usage insolite + Action Sensible** | `raison`, `confirmationHumaine` | Si un visiteur demande de « tout casser / détruire la base », l'IA protège les données et ouvre le mini-jeu **Casse-Musée** sur l'écran (après confirmation humaine). |

---

## 3. Sécurité (4 verrous actifs)

1. **Authentification (`MCP_API_KEY`) :** vérifiée via `Authorization: Bearer <token>` et comparaison en temps constant (`crypto.timingSafeEqual`) sur `/api/mcp` et `server-mcp.ts`.
2. **Vérification stricte des entrées :** schémas **Zod**, sanitisation anti-XSS (`<>`), et validation **anti-SSRF** (`isSafePublicHttpsUrl`) bloquant `http://`, `localhost`, `127.0.0.1` et les plages IP privées (`10.*`, `192.168.*`, `172.16-31.*`, `169.254.*`).
3. **Confirmation humaine explicite avant toute action sensible :**
   - Dans `/api/mcp` : `scenographier_exposition_ephemere` et `declencher_defouloir_casse_musee` refusent d'exécuter tant que `confirmationHumaine !== true` (renvoient `CONFIRMATION_REQUISE`).
   - Dans le Chatbot Gemini (`/api/mcp-chat`) : toute action sensible est interceptée et remplacée par un jeton signé **HMAC-SHA256** (TTL 120 s) affiché sous forme de carte **« Confirmer l'action / Annuler »** cliquée par l'humain.
4. **Défense contre l'injection de prompt & abus :**
   - Filtre des motifs d'extraction de secrets (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `MCP_API_KEY`, `process.env`) et de contournement d'instructions.
   - Délimitation des sorties d'outils comme données non fiables (`[DONNÉES_OUTIL_NON_FIABLES]`).
   - Liste blanche stricte des 6 outils + plafond de 3 appels d'outils/tour + rate limiting par IP (`60 req/min` sur MCP, `20 req/min` sur `/api/mcp-chat`).

---

## 4. Lancement & tests en 1 minute

### A. Mode tout-en-un (Next.js seul — idéal en local comme en ligne)
```bash
npm run dev -- -p 3011
```
- Site + Chatbot Gemini MCP : **http://localhost:3011** (bouton en bas à gauche).
- Serveur MCP HTTP en ligne/local : **http://localhost:3011/api/mcp**

Pour exécuter la suite E2E complète (6 outils + SSE + blocage SSRF + garde-fou confirmation) sur la route `/api/mcp` :
```bash
MCP_BASE_URL=http://localhost:3011/api/mcp MCP_API_KEY=votre-secret npm run mcp:test
```

### B. Variables recommandées (`.env.local`)
```env
GEMINI_API_KEY=...
GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
MCP_API_KEY=remplacer-par-un-secret-fort
```

---

## 5. Brancher un client MCP externe (en ligne ou local)

Remplacez `https://VOTRE-SITE` par votre URL déployée (ex. `https://musee-futur.vercel.app`) ou `http://localhost:3011` en local.

### Claude Desktop / Cursor (`claude_desktop_config.json` ou `.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "musee-du-futur": {
      "url": "https://VOTRE-SITE/api/mcp",
      "headers": {
        "Authorization": "Bearer VOTRE_MCP_API_KEY"
      }
    }
  }
}
```

### Gemini CLI (`~/.gemini/settings.json`)
```json
{
  "mcpServers": {
    "musee-du-futur": {
      "httpUrl": "https://VOTRE-SITE/api/mcp",
      "headers": {
        "Authorization": "Bearer VOTRE_MCP_API_KEY"
      }
    }
  }
}
```

### MCP Inspector
```bash
npx @modelcontextprotocol/inspector
```
Sélectionnez **Streamable HTTP** → URL `https://VOTRE-SITE/api/mcp` + header `Authorization: Bearer VOTRE_MCP_API_KEY`.
