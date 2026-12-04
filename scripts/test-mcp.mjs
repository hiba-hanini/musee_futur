const RAW_BASE_URL = (process.env.MCP_BASE_URL || "http://localhost:3001").replace(
  /\/$/,
  ""
);
const MCP_API_KEY = process.env.MCP_API_KEY?.trim();

const IS_NEXT_API_ROUTE = RAW_BASE_URL.endsWith("/api/mcp");
const MCP_POST_URL = IS_NEXT_API_ROUTE ? RAW_BASE_URL : `${RAW_BASE_URL}/mcp`;
const SSE_URL = `${RAW_BASE_URL}/events`;
const EPHEMERAL_URL = `${RAW_BASE_URL}/ephemeral`;
const HEALTH_URL = `${RAW_BASE_URL}/health`;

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
      throw new Error(`Réponse SSE vide depuis POST ${MCP_POST_URL}: ${rawText}`);
    }
    return JSON.parse(dataLines[dataLines.length - 1]);
  }

  throw new Error(
    `Type de contenu inattendu (${response.status}): ${contentType} -> ${rawText}`
  );
}

async function rpcCall(id, method, params = {}) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (MCP_API_KEY) {
    headers.Authorization = `Bearer ${MCP_API_KEY}`;
  }

  const res = await fetch(MCP_POST_URL, {
    method: "POST",
    headers,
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
  console.log(`1. Vérification de ${HEALTH_URL} ...`);
  const healthRes = await fetch(HEALTH_URL);
  if (!healthRes.ok) {
    throw new Error(`Healthcheck échoué (${healthRes.status})`);
  }
  const health = await healthRes.json();
  console.log("   OK:", health);

  // Ouverture du flux SSE /events en parallèle
  console.log(`2. Connexion au flux SSE ${SSE_URL} ...`);
  const sseController = new AbortController();
  const receivedEvents = [];
  const sseResponse = await fetch(SSE_URL, {
    signal: sseController.signal,
  });

  if (!sseResponse.ok || !sseResponse.body) {
    throw new Error(`Impossible d'ouvrir ${SSE_URL} (${sseResponse.status})`);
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

  await new Promise((r) => setTimeout(r, 150));

  try {
    console.log(`3. Initialisation MCP sur ${MCP_POST_URL} + liste des 6 outils...`);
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
      "rechercher_archives_musee",
      "ouvrir_faille_temporelle",
      "scenographier_exposition_ephemere",
      "auditer_paradoxe_temporel",
      "verifier_info_intox",
      "declencher_defouloir_casse_musee",
    ]) {
      if (!toolNames.includes(expected)) {
        throw new Error(`Outil manquant dans tools/list: ${expected}`);
      }
    }

    console.log("4. Test rechercher_archives_musee (requete='Transformer')...");
    const tool0 = await rpcCall(3, "tools/call", {
      name: "rechercher_archives_musee",
      arguments: { requete: "Transformer", limite: 3 },
    });
    console.log("   Réponse:", tool0.content?.[0]?.text?.slice(0, 140));

    console.log("5. Test ouvrir_faille_temporelle (annee=2017)...");
    const tool1 = await rpcCall(4, "tools/call", {
      name: "ouvrir_faille_temporelle",
      arguments: { annee: 2017 },
    });
    console.log("   Réponse:", tool1.content?.[0]?.text?.slice(0, 140));

    console.log("6a. Test garde-fou CONFIRMATION_REQUISE (sans confirmationHumaine)...");
    const tool2Unconfirmed = await rpcCall(5, "tools/call", {
      name: "scenographier_exposition_ephemere",
      arguments: {
        titreExposition: "AlphaFold 2 et le repliement des protéines",
        annee: 2020,
        objetPhare: "Modèle structural 3D DeepMind CASP14",
        thematique: "Intelligence artificielle",
        cartelScientifique:
          "En 2020, AlphaFold 2 a atteint une précision de rang atomique lors du benchmark CASP14.",
        sourceUrl: "https://www.nature.com/articles/s41586-021-03819-2",
      },
    });
    if (!tool2Unconfirmed.content?.[0]?.text?.includes("CONFIRMATION_REQUISE")) {
      throw new Error("scenographier_exposition_ephemere aurait dû exiger confirmationHumaine=true");
    }
    console.log("   OK: action bloquée tant que confirmationHumaine !== true");

    console.log("6b. Test garde-fou anti-SSRF (URL privée http://127.0.0.1/secret)...");
    const tool2Ssrf = await rpcCall(6, "tools/call", {
      name: "scenographier_exposition_ephemere",
      arguments: {
        titreExposition: "Test SSRF interdit",
        annee: 2020,
        objetPhare: "Objet test",
        thematique: "Intelligence artificielle",
        cartelScientifique:
          "Texte de test suffisamment long pour valider le schéma Zod du cartel scientifique.",
        sourceUrl: "http://127.0.0.1/secret",
        confirmationHumaine: true,
      },
    });
    if (!tool2Ssrf.content?.[0]?.text?.includes("BLOQUE_SECURITE")) {
      throw new Error("L'URL privée localhost/127.0.0.1 aurait dû être bloquée !");
    }
    console.log("   OK: URL privée rejetée par isSafePublicHttpsUrl");

    console.log("6c. Test scenographier_exposition_ephemere avec confirmationHumaine=true...");
    const tool2Confirmed = await rpcCall(7, "tools/call", {
      name: "scenographier_exposition_ephemere",
      arguments: {
        titreExposition: "AlphaFold 2 et le repliement des protéines",
        annee: 2020,
        objetPhare: "Modèle structural 3D DeepMind CASP14",
        thematique: "Intelligence artificielle",
        cartelScientifique:
          "En 2020, AlphaFold 2 a atteint une précision de rang atomique lors du benchmark CASP14, transformant la biologie structurale.",
        sourceUrl: "https://www.nature.com/articles/s41586-021-03819-2",
        confirmationHumaine: true,
      },
    });
    console.log("   Réponse:", tool2Confirmed.content?.[0]?.text?.slice(0, 140));

    console.log("7. Test auditer_paradoxe_temporel (anachronisme 2099)...");
    const tool3 = await rpcCall(8, "tools/call", {
      name: "auditer_paradoxe_temporel",
      arguments: {
        nomInnovation: "Téléporteur quantique 2099",
        anneeProposee: 2099,
        datePublicationSource: "2099-01-01",
      },
    });
    console.log("   Réponse:", tool3.content?.[0]?.text?.slice(0, 140));

    console.log("8. Test verifier_info_intox (affirmation trompeuse)...");
    const tool4 = await rpcCall(9, "tools/call", {
      name: "verifier_info_intox",
      arguments: {
        nomInnovation: "Batterie perpétuelle 500%",
        texte:
          "RÉVÉLATION CHOC ! Une batterie quantique secrète produit 500 % d'énergie infinie gratuite en violant la thermodynamique et tous les gouvernements cachent ce miracle !!",
        declencherAlerteSiIntox: true,
      },
    });
    console.log("   Réponse:", tool4.content?.[0]?.text?.slice(0, 160));

    console.log("9. Test declencher_defouloir_casse_musee (usage ludique confirmé)...");
    const tool5 = await rpcCall(10, "tools/call", {
      name: "declencher_defouloir_casse_musee",
      arguments: {
        raison: "Le visiteur veut tout casser",
        confirmationHumaine: true,
      },
    });
    console.log("   Réponse:", tool5.content?.[0]?.text?.slice(0, 140));

    await new Promise((r) => setTimeout(r, 300));

    const eventTypes = receivedEvents.map((e) => e.evenement);
    console.log("10. Événements SSE reçus:", eventTypes.join(", "));

    for (const expectedEvent of [
      "VOYAGE_TEMPOREL",
      "NOUVELLE_EXPOSITION_IA",
      "ALERTE_PARADOXE_TEMPOREL",
      "MODE_CASSE_MUSEE",
    ]) {
      if (!eventTypes.includes(expectedEvent)) {
        throw new Error(`Événement SSE attendu non reçu: ${expectedEvent}`);
      }
    }

    const ephRes = await fetch(EPHEMERAL_URL);
    const ephJson = await ephRes.json();
    if (!Array.isArray(ephJson.exhibitions) || ephJson.exhibitions.length === 0) {
      throw new Error(`${EPHEMERAL_URL} ne contient pas l'exposition créée.`);
    }

    console.log("Tous les tests MCP (6 outils + sécurité + SSE) ont réussi.");
  } finally {
    sseController.abort();
    await pumpPromise.catch(() => {});
  }
}

main().catch((err) => {
  console.error("ÉCHEC du test MCP :", err);
  process.exit(1);
});
