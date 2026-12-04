const BASE_URL = process.env.MCP_BASE_URL || "http://localhost:3001";

async function parseMcpResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  const rawText = await response.text();

  if (contentType.includes("application/json")) {
    return JSON.parse(rawText);
  }

  if (contentType.includes("text/event-stream")) {
    const dataLines = rawText
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trim())
      .filter(Boolean);
    if (dataLines.length === 0) {
      throw new Error(`Réponse SSE vide depuis POST /mcp: ${rawText}`);
    }
    return JSON.parse(dataLines[dataLines.length - 1]);
  }

  throw new Error(`Type de contenu inattendu (${response.status}): ${contentType} -> ${rawText}`);
}

async function rpcCall(id, method, params = {}) {
  const res = await fetch(`${BASE_URL}/mcp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method,
      params,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status} sur ${method}: ${body}`);
  }

  const parsed = await parseMcpResponse(res);
  if (parsed.error) {
    throw new Error(`Erreur JSON-RPC sur ${method}: ${JSON.stringify(parsed.error)}`);
  }
  return parsed.result;
}

async function main() {
  console.log(`1. Vérification de ${BASE_URL}/health ...`);
  const healthRes = await fetch(`${BASE_URL}/health`);
  if (!healthRes.ok) {
    throw new Error(`Healthcheck échoué (${healthRes.status})`);
  }
  const health = await healthRes.json();
  console.log("   OK:", health);

  // Ouverture du flux SSE /events en parallèle
  console.log(`2. Connexion au flux SSE ${BASE_URL}/events ...`);
  const sseController = new AbortController();
  const receivedEvents = [];
  const sseResponse = await fetch(`${BASE_URL}/events`, {
    signal: sseController.signal,
  });

  if (!sseResponse.ok || !sseResponse.body) {
    throw new Error(`Impossible d'ouvrir /events (${sseResponse.status})`);
  }

  const reader = sseResponse.body.getReader();
  const decoder = new TextDecoder();
  let sseBuffer = "";

  const pumpPromise = (async () => {
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });
        const frames = sseBuffer.split("\n\n");
        sseBuffer = frames.pop() || "";
        for (const frame of frames) {
          for (const line of frame.split("\n")) {
            if (line.startsWith("data:")) {
              const payload = JSON.parse(line.slice(5).trim());
              receivedEvents.push(payload);
            }
          }
        }
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        throw err;
      }
    }
  })();

  // Petite pause pour laisser le client SSE s'enregistrer côté serveur
  await new Promise((r) => setTimeout(r, 150));

  try {
    console.log("3. Initialisation MCP + liste des outils...");
    const init = await rpcCall(1, "initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "musee-mcp-test", version: "1.0.0" },
    });
    console.log("   Serveur:", init.serverInfo?.name, init.serverInfo?.version);

    const toolsList = await rpcCall(2, "tools/list", {});
    const toolNames = (toolsList.tools || []).map((t) => t.name);
    console.log("   Outils exposés:", toolNames.join(", "));

    for (const expected of [
      "ouvrir_faille_temporelle",
      "scenographier_exposition_ephemere",
      "auditer_paradoxe_temporel",
      "verifier_info_intox",
    ]) {
      if (!toolNames.includes(expected)) {
        throw new Error(`Outil manquant dans tools/list: ${expected}`);
      }
    }

    console.log("4. Test ouvrir_faille_temporelle (annee=2017)...");
    const tool1 = await rpcCall(3, "tools/call", {
      name: "ouvrir_faille_temporelle",
      arguments: { annee: 2017 },
    });
    console.log("   Réponse:", tool1.content?.[0]?.text?.slice(0, 140));

    console.log("5. Test scenographier_exposition_ephemere (2020 AlphaFold)...");
    const tool2 = await rpcCall(4, "tools/call", {
      name: "scenographier_exposition_ephemere",
      arguments: {
        titreExposition: "AlphaFold 2 et le repliement des protéines",
        annee: 2020,
        objetPhare: "Modèle structural 3D DeepMind CASP14",
        thematique: "Intelligence artificielle",
        cartelScientifique:
          "En 2020, AlphaFold 2 a atteint une précision de rang atomique lors du benchmark CASP14, transformant la biologie structurale.",
        sourceUrl: "https://www.nature.com/articles/s41586-021-03819-2",
      },
    });
    console.log("   Réponse:", tool2.content?.[0]?.text?.slice(0, 140));

    console.log("6. Test auditer_paradoxe_temporel (anachronisme 2099)...");
    const tool3 = await rpcCall(5, "tools/call", {
      name: "auditer_paradoxe_temporel",
      arguments: {
        nomInnovation: "Téléporteur quantique 2099",
        anneeProposee: 2099,
        datePublicationSource: "2099-01-01",
      },
    });
    console.log("   Réponse:", tool3.content?.[0]?.text?.slice(0, 140));

    console.log("7. Test verifier_info_intox (affirmation trompeuse)...");
    const tool4 = await rpcCall(6, "tools/call", {
      name: "verifier_info_intox",
      arguments: {
        nomInnovation: "Batterie perpétuelle 500%",
        texte:
          "RÉVÉLATION CHOC ! Une batterie quantique secrète produit 500 % d'énergie infinie gratuite en violant la thermodynamique et tous les gouvernements cachent ce miracle !!",
        declencherAlerteSiIntox: true,
      },
    });
    console.log("   Réponse:", tool4.content?.[0]?.text?.slice(0, 160));

    // Attendre brièvement la réception de tous les événements SSE
    await new Promise((r) => setTimeout(r, 250));

    const eventTypes = receivedEvents.map((e) => e.evenement);
    console.log("8. Événements SSE reçus:", eventTypes.join(", "));

    for (const expectedEvent of [
      "VOYAGE_TEMPOREL",
      "NOUVELLE_EXPOSITION_IA",
      "ALERTE_PARADOXE_TEMPOREL",
    ]) {
      if (!eventTypes.includes(expectedEvent)) {
        throw new Error(`Événement SSE attendu non reçu: ${expectedEvent}`);
      }
    }

    const ephRes = await fetch(`${BASE_URL}/ephemeral`);
    const ephJson = await ephRes.json();
    if (!Array.isArray(ephJson.exhibitions) || ephJson.exhibitions.length === 0) {
      throw new Error("GET /ephemeral ne contient pas l'exposition créée.");
    }

    console.log("Tous les tests MCP + SSE ont réussi.");
  } finally {
    sseController.abort();
    await pumpPromise.catch(() => {});
  }
}

main().catch((err) => {
  console.error("ÉCHEC du test MCP :", err);
  process.exit(1);
});
