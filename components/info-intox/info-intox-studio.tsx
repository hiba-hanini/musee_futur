"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CopyCheck,
  HelpCircle,
  Scale,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  INFO_INTOX_EXAMPLES,
  type InfoIntoxAnalysisResult,
  type InnovationVerificationResult,
} from "@/lib/info-intox-types";
import { Input, Select, Textarea } from "@/components/ui/fields";

interface GalleryOption {
  id: string;
  title: string;
  category: string;
  era_start: number;
  era_end: number;
}

interface InfoIntoxStudioProps {
  exhibitions: GalleryOption[];
}

export function InfoIntoxStudio({ exhibitions }: InfoIntoxStudioProps) {
  const [tab, setTab] = React.useState<"analyze" | "propose">("analyze");

  // Onglet 1 : Analyseur de fiabilité de texte
  const [text, setText] = React.useState(INFO_INTOX_EXAMPLES[0].text);
  const [loadingAnalyze, setLoadingAnalyze] = React.useState(false);
  const [analyzeError, setAnalyzeError] = React.useState<string | null>(null);
  const [analysisResult, setAnalysisResult] =
    React.useState<InfoIntoxAnalysisResult | null>(null);

  // Onglet 2 : Proposition & Vérification d'innovation
  const [exhibitionId, setExhibitionId] = React.useState(
    exhibitions[0]?.id ?? ""
  );
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState("Innovation scientifique");
  const [historicalPeriod, setHistoricalPeriod] = React.useState("2026");
  const [description, setDescription] = React.useState("");
  const [sourceUrl, setSourceUrl] = React.useState("");
  const [loadingPropose, setLoadingPropose] = React.useState(false);
  const [proposeError, setProposeError] = React.useState<string | null>(null);
  const [proposalResult, setProposalResult] =
    React.useState<InnovationVerificationResult | null>(null);

  async function runTextAnalysis(targetText = text) {
    setLoadingAnalyze(true);
    setAnalyzeError(null);
    try {
      const res = await fetch("/api/info-intox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "analyze", text: targetText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analyse impossible.");
      setAnalysisResult(data as InfoIntoxAnalysisResult);
    } catch (err) {
      setAnalyzeError(
        err instanceof Error ? err.message : "Erreur lors de l'analyse."
      );
    } finally {
      setLoadingAnalyze(false);
    }
  }

  async function runInnovationVerification(e: React.FormEvent) {
    e.preventDefault();
    setLoadingPropose(true);
    setProposeError(null);
    try {
      const res = await fetch("/api/info-intox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "propose",
          exhibitionId,
          title,
          category,
          historicalPeriod,
          description,
          sourceUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Vérification impossible.");
      setProposalResult(data as InnovationVerificationResult);
    } catch (err) {
      setProposeError(
        err instanceof Error ? err.message : "Erreur lors de la vérification."
      );
    } finally {
      setLoadingPropose(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
      {/* En-tête éditorial fidèle à la palette du musée */}
      <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#79380B]/20 pb-7 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-bold tracking-[0.24em] text-[#AD6D15] uppercase">
            Défi A2TS · Mathématiques, IA &amp; Esprit Critique
          </p>
          <h1 className="font-display mt-2 text-4xl font-medium text-[#441004] sm:text-6xl">
            Info ou Intox ?
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#441004]/80">
            Authentifiez une affirmation scientifique ou proposez une nouvelle
            innovation dans une galerie : modèle mathématique pondéré (5 critères
            + marge d&apos;incertitude), détection de doublons, corroboration RAG et
            arbitrage par LLM.
          </p>
        </div>
        <div className="inline-flex shrink-0 items-center gap-2 border border-[#79380B]/25 bg-white/60 px-3.5 py-2 text-xs font-medium text-[#79380B]">
          <ShieldCheck className="h-4 w-4 text-[#AD6D15]" />
          <span>Vérification mathématique &amp; RAG</span>
        </div>
      </div>

      {/* Onglets */}
      <div className="mb-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setTab("analyze")}
          className={`cursor-pointer border px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition-colors ${
            tab === "analyze"
              ? "border-[#441004] bg-[#441004] text-[#FBF5D2]"
              : "border-[#79380B]/30 bg-white/70 text-[#441004] hover:border-[#79380B]"
          }`}
        >
          1. Vérifier un texte (Info ou Intox)
        </button>
        <button
          type="button"
          onClick={() => setTab("propose")}
          className={`cursor-pointer border px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase transition-colors ${
            tab === "propose"
              ? "border-[#441004] bg-[#441004] text-[#FBF5D2]"
              : "border-[#79380B]/30 bg-white/70 text-[#441004] hover:border-[#79380B]"
          }`}
        >
          2. Proposer &amp; Vérifier une innovation
        </button>
      </div>

      {tab === "analyze" ? (
        <div className="space-y-8">
          <section className="space-y-5 border border-[#79380B]/20 bg-white/75 p-6 md:p-8">
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold tracking-[0.16em] text-[#79380B] uppercase">
                Trois cas de démonstration (fiable, trompeur, difficile à vérifier)
              </p>
              <div className="flex flex-wrap gap-2">
                {INFO_INTOX_EXAMPLES.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      setText(ex.text);
                      void runTextAnalysis(ex.text);
                    }}
                    className="cursor-pointer border border-[#79380B]/30 bg-[#FBF5D2]/70 px-4 py-2 text-xs font-semibold text-[#441004] transition-colors hover:border-[#441004] hover:bg-[#441004] hover:text-[#FBF5D2]"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>

            <Textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label="Texte à analyser pour sa fiabilité"
              placeholder="Collez ici un article, une affirmation ou une statistique à vérifier..."
            />

            {analyzeError && (
              <div className="border border-[#9B2226]/35 bg-[#FBEAEA] px-4 py-3 text-xs text-[#9B2226]">
                {analyzeError}
              </div>
            )}

            <button
              type="button"
              disabled={loadingAnalyze}
              onClick={() => void runTextAnalysis()}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#441004] bg-[#441004] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#FBF5D2] uppercase transition-colors hover:bg-[#79380B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Scale className="h-4 w-4" />
              {loadingAnalyze
                ? "Calcul mathématique, RAG & LLM..."
                : "Estimer la fiabilité"}
            </button>
          </section>

          {analysisResult && (
            <div className="space-y-6">
              {/* Score + Verdict + Explication + Sources + Justification refus */}
              <section className="grid gap-6 border border-[#79380B]/20 bg-white/80 p-6 md:grid-cols-12 md:p-8">
                <div className="border-b border-[#79380B]/20 pb-5 md:col-span-4 md:border-r md:border-b-0 md:pr-6 md:pb-0">
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#AD6D15] uppercase">
                    Indice de fiabilité
                  </p>
                  <p className="font-display mt-2 text-6xl font-medium text-[#441004] tabular-nums">
                    {analysisResult.reliabilityScore}
                    <span className="text-xl text-[#79380B]/70"> / 100</span>
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#79380B]">
                    Marge d&apos;incertitude : ± {analysisResult.uncertaintyMargin} %
                  </p>
                </div>

                <div className="space-y-3 md:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`px-3.5 py-1 text-[11px] font-bold tracking-[0.14em] uppercase ${
                        analysisResult.verdict === "Fiable"
                          ? "bg-[#1F5C42] text-white"
                          : analysisResult.verdict === "Incertain / À vérifier"
                            ? "border border-[#AD6D15]/45 bg-[#FEE39F] text-[#79380B]"
                            : "bg-[#9B2226] text-white"
                      }`}
                    >
                      {analysisResult.verdict}
                    </span>
                    <span className="text-[11px] font-semibold tracking-[0.12em] text-[#79380B]/75 uppercase">
                      {analysisResult.usedLlm ? "Maths + RAG + LLM" : "Maths + RAG"}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#441004]">
                    {analysisResult.aiExplanation}
                  </p>

                  {analysisResult.rejectionReason && (
                    <div className="border border-[#9B2226]/35 bg-[#FBEAEA] px-4 py-3 text-xs text-[#9B2226]">
                      <span className="mr-1.5 font-bold tracking-wider uppercase">
                        Justification du refus :
                      </span>
                      {analysisResult.rejectionReason}
                    </div>
                  )}

                  {analysisResult.supportingSources.length > 0 && (
                    <div className="border border-[#1F5C42]/30 bg-[#EEF7F2] px-4 py-3 text-xs text-[#1F5C42]">
                      <p className="font-bold tracking-wider uppercase">
                        Sources confirmant l&apos;information
                      </p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#441004]">
                        {analysisResult.supportingSources.map((src) => (
                          <li key={src}>{src}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>

              {/* 5 critères mathématiques */}
              <section className="border border-[#79380B]/20 bg-white/80 p-6 md:p-8">
                <h2 className="font-display text-2xl font-medium text-[#441004]">
                  Décomposition mathématique pondérée (5 critères)
                </h2>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {analysisResult.criteria.map((c) => (
                    <div
                      key={c.name}
                      className="border border-[#79380B]/15 bg-[#FBF5D2]/55 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold tracking-wider text-[#441004] uppercase">
                          {c.name}
                        </span>
                        <span className="text-xs font-bold text-[#79380B]">
                          {c.score}/100 (poids {Math.round(c.weight * 100)}%)
                        </span>
                      </div>
                      <div className="mt-2 h-2 bg-[#79380B]/15">
                        <div
                          className="h-full bg-[#AD6D15]"
                          style={{ width: `${c.score}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs leading-5 text-[#441004]/80">
                        {c.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Indices & Incertitudes */}
              <div className="grid gap-6 md:grid-cols-2">
                <section className="border border-[#79380B]/20 bg-white/80 p-6">
                  <h3 className="font-display flex items-center gap-2 text-2xl font-medium text-[#441004]">
                    <Sparkles className="h-4 w-4 text-[#AD6D15]" />
                    Indices repérés
                  </h3>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-5 text-[#441004]/85">
                    {analysisResult.detectedClues.length > 0 ? (
                      analysisResult.detectedClues.map((clue) => (
                        <li key={clue}>{clue}</li>
                      ))
                    ) : (
                      <li>Aucun indice fort isolé.</li>
                    )}
                  </ul>
                </section>

                <section className="border border-[#AD6D15]/40 bg-[#FEE39F]/35 p-6">
                  <h3 className="font-display flex items-center gap-2 text-2xl font-medium text-[#441004]">
                    <HelpCircle className="h-4 w-4 text-[#79380B]" />
                    Ce qui reste incertain
                  </h3>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-5 text-[#441004]/85">
                    {analysisResult.uncertainties.length > 0 ? (
                      analysisResult.uncertainties.map((u) => <li key={u}>{u}</li>)
                    ) : (
                      <li>Aucune zone d&apos;ombre majeure signalée.</li>
                    )}
                  </ul>
                </section>
              </div>

              {analysisResult.ragReferences.length > 0 && (
                <section className="border border-[#79380B]/20 bg-white/80 p-6">
                  <h3 className="font-display text-2xl font-medium text-[#441004]">
                    Références retrouvées dans la base du Musée (RAG)
                  </h3>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {analysisResult.ragReferences.map((ref, idx) => (
                      <div
                        key={`${ref.title}-${idx}`}
                        className="border border-[#79380B]/15 bg-[#FBF5D2]/50 p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#441004]">
                            {ref.title}
                          </span>
                          <span className="text-[11px] font-bold text-[#79380B]">
                            {Math.round(ref.similarity * 100)} %
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#441004]/75">
                          {ref.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          <form
            onSubmit={runInnovationVerification}
            className="space-y-5 border border-[#79380B]/20 bg-white/75 p-6 md:p-8"
          >
            <div className="border-b border-[#79380B]/15 pb-4">
              <h2 className="font-display text-2xl font-medium text-[#441004]">
                Proposer une innovation dans une galerie du musée
              </h2>
              <p className="mt-1 text-xs text-[#441004]/75">
                Votre proposition passe par 3 contrôles : (1) détection
                mathématique + LLM de doublon sur tout le site, (2) cohérence
                interne, (3) compatibilité scientifique avec les sources RAG.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
                  Galerie / Exposition d&apos;appartenance *
                </label>
                <Select
                  required
                  value={exhibitionId}
                  onChange={(e) => setExhibitionId(e.target.value)}
                >
                  {exhibitions.length === 0 ? (
                    <option value="">Aucune galerie publiée</option>
                  ) : (
                    exhibitions.map((expo) => (
                      <option key={expo.id} value={expo.id}>
                        {expo.title} ({expo.era_start}–{expo.era_end})
                      </option>
                    ))
                  )}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
                  Titre de l&apos;innovation *
                </label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex : Dessalement solaire passif à membrane graphène"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
                  Catégorie *
                </label>
                <Input
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Énergie, Biotechnologie, IA..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
                  Année ou période *
                </label>
                <Input
                  required
                  value={historicalPeriod}
                  onChange={(e) => setHistoricalPeriod(e.target.value)}
                  placeholder="Ex : 2024 ou Projection 2036"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
                Description scientifique &amp; arguments *
              </label>
              <Textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez le principe scientifique, les résultats mesurés, et la source..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
                Source / DOI / Lien (recommandé pour publication)
              </label>
              <Input
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://doi.org/10.1038/..."
              />
            </div>

            {proposeError && (
              <div className="border border-[#9B2226]/35 bg-[#FBEAEA] px-4 py-3 text-xs text-[#9B2226]">
                {proposeError}
              </div>
            )}

            <button
              type="submit"
              disabled={loadingPropose || exhibitions.length === 0}
              className="inline-flex cursor-pointer items-center gap-2 border border-[#441004] bg-[#441004] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#FBF5D2] uppercase transition-colors hover:bg-[#79380B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {loadingPropose
                ? "Vérification doublon, cohérence & LLM..."
                : "Vérifier et soumettre l'innovation"}
            </button>
          </form>

          {proposalResult && (
            <div className="space-y-6">
              <section
                className={`border p-6 ${
                  proposalResult.accepted
                    ? "border-[#1F5C42]/40 bg-[#EEF7F2]"
                    : proposalResult.statusLabel.startsWith("Refusée")
                      ? "border-[#9B2226]/40 bg-[#FBEAEA]"
                      : "border-[#AD6D15]/45 bg-[#FEE39F]/40"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {proposalResult.accepted ? (
                      <CheckCircle2 className="h-6 w-6 text-[#1F5C42]" />
                    ) : proposalResult.statusLabel.startsWith("Refusée") ? (
                      <XCircle className="h-6 w-6 text-[#9B2226]" />
                    ) : (
                      <AlertTriangle className="h-6 w-6 text-[#79380B]" />
                    )}
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
                        Décision du comité Info ou Intox
                      </p>
                      <h3 className="font-display text-2xl font-medium text-[#441004]">
                        {proposalResult.statusLabel}
                      </h3>
                      {!proposalResult.accepted &&
                        proposalResult.rejectionReason && (
                          <p className="mt-1.5 text-xs font-semibold text-[#9B2226]">
                            {proposalResult.rejectionReason}
                          </p>
                        )}
                    </div>
                  </div>
                  {proposalResult.savedArtifactId && (
                    <Link
                      href={`/artifacts/${proposalResult.savedArtifactId}`}
                      className="inline-flex items-center gap-2 border border-[#441004] bg-[#441004] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#FBF5D2] uppercase hover:bg-[#79380B]"
                    >
                      Voir l&apos;œuvre publiée
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </section>

              <div className="grid gap-5 md:grid-cols-3">
                <div className="border border-[#79380B]/20 bg-white/80 p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-wider text-[#AD6D15] uppercase">
                      1. Anti-doublon (Maths + LLM)
                    </span>
                    <CopyCheck
                      className={`h-4 w-4 ${
                        proposalResult.duplicateCheck.hasDuplicate
                          ? "text-[#9B2226]"
                          : "text-[#1F5C42]"
                      }`}
                    />
                  </div>
                  <p className="font-display mt-2 text-2xl font-medium text-[#441004]">
                    {proposalResult.duplicateCheck.hasDuplicate
                      ? "Doublon détecté"
                      : "Original (non-doublon)"}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#441004]/80">
                    {proposalResult.duplicateCheck.llmVerdict}
                  </p>
                  {proposalResult.duplicateCheck.closestMatch && (
                    <div className="mt-3 border border-[#79380B]/15 bg-[#FBF5D2]/60 p-2.5 text-[11px] text-[#441004]">
                      Plus proche :{" "}
                      <strong>
                        {proposalResult.duplicateCheck.closestMatch.title}
                      </strong>{" "}
                      (
                      {Math.round(
                        proposalResult.duplicateCheck.closestMatch
                          .lexicalSimilarity * 100
                      )}
                      %)
                    </div>
                  )}
                </div>

                <div className="border border-[#79380B]/20 bg-white/80 p-5">
                  <span className="text-[10px] font-bold tracking-wider text-[#AD6D15] uppercase">
                    2. Cohérence interne
                  </span>
                  <p className="font-display mt-2 text-2xl font-medium text-[#441004]">
                    {proposalResult.internalCoherence.coherent
                      ? "Cohérente"
                      : "Incohérence détectée"}{" "}
                    ({proposalResult.internalCoherence.score}/100)
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#441004]/80">
                    {proposalResult.internalCoherence.explanation}
                  </p>
                </div>

                <div className="border border-[#79380B]/20 bg-white/80 p-5">
                  <span className="text-[10px] font-bold tracking-wider text-[#AD6D15] uppercase">
                    3. Sources &amp; Compatibilité LLM
                  </span>
                  <p className="font-display mt-2 text-2xl font-medium text-[#441004]">
                    {proposalResult.sourceCompatibility.reliabilityScore}/100 (±
                    {proposalResult.sourceCompatibility.uncertaintyMargin}%)
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#441004]/80">
                    {proposalResult.sourceCompatibility.verdict}
                  </p>
                  {proposalResult.sourceCompatibility.supportingSources.length >
                    0 && (
                    <div className="mt-3 border border-[#1F5C42]/30 bg-[#EEF7F2] p-2.5 text-[11px] text-[#1F5C42]">
                      <p className="font-bold uppercase">Sources citées</p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#441004]">
                        {proposalResult.sourceCompatibility.supportingSources.map(
                          (src) => (
                            <li key={src}>{src}</li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Méthodologie & Limites (exigence du jury A2TS) */}
      <section className="mt-10 border border-[#79380B]/20 bg-[#FEE39F]/30 p-6 md:p-8">
        <h2 className="font-display text-2xl font-medium text-[#441004]">
          Méthode mathématique, rôle de l&apos;IA et limites
        </h2>
        <div className="mt-4 grid gap-6 text-xs leading-6 text-[#441004]/85 md:grid-cols-3">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
              Modèle mathématique explicable
            </p>
            <p className="mt-1.5">
              Chaque texte reçoit un score pondéré sur 5 axes (spécificité,
              sobriété, cohérence physique/temporelle, corroboration RAG,
              richesse lexicale) et une marge d&apos;incertitude issue de
              l&apos;écart-type des critères. L&apos;anti-doublon combine
              similarité de Jaccard et trigrammes de caractères.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
              Rôle du RAG &amp; du LLM
            </p>
            <p className="mt-1.5">
              Le RAG interroge les passages indexés dans{" "}
              <code>document_chunks</code> et les œuvres de{" "}
              <code>artifacts</code>. Le LLM arbitre les nuances sémantiques,
              cite les sources qui confirment la véracité et justifie tout refus
              en une phrase.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
              Limites &amp; Esprit critique
            </p>
            <p className="mt-1.5">
              Un score élevé mesure la présence d&apos;indices formels et la
              compatibilité avec le corpus du musée, mais ne remplace jamais une
              vérification humaine des sources primaires (surtout pour les
              scénarios prospectifs 2027–2046).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
