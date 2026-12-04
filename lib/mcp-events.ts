export interface McpExposition {
  id: string;
  annee: number;
  exposition: string;
  objet: string;
  thematique: string;
  sourceUrl: string;
  resume: string;
  statut: "Certifié" | "Éphémère IA";
}

export interface McpVoyageTemporelPayload {
  annee: number;
  thematique?: string;
  resultats: McpExposition[];
}

export interface McpParadoxePayload {
  nomInnovation: string;
  anneeProposee?: number;
  raisons: string[];
}

export type McpSseEvent =
  | {
      evenement: "VOYAGE_TEMPOREL";
      payload: McpVoyageTemporelPayload;
      timestamp: string;
    }
  | {
      evenement: "NOUVELLE_EXPOSITION_IA";
      payload: McpExposition;
      timestamp: string;
    }
  | {
      evenement: "ALERTE_PARADOXE_TEMPOREL";
      payload: McpParadoxePayload;
      timestamp: string;
    };

export const MCP_EPHEMERAL_STORAGE_KEY = "musee_futur_mcp_ephemeral_v1";

export function getMcpSseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_MCP_SSE_URL?.trim() || "http://localhost:3001/events"
  );
}

export function getMcpBaseUrl(): string {
  return getMcpSseUrl().replace(/\/events\/?$/, "");
}
