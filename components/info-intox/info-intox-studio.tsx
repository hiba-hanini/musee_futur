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
import { Button } from "@/components/ui/button";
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

  // Tab 1: Text reliability analyzer
  const [text, setText] = React.useState(INFO_INTOX_EXAMPLES[0].text);
  const [loadingAnalyze, setLoadingAnalyze] = React.useState(false);
  const [analyzeError, setAnalyzeError] = React.useState<string | null>(null);
  const [analysisResult, setAnalysisResult] =
    React.useState<InfoIntoxAnalysisResult | null>(null);

  // Tab 2: Innovation submission + 3-step verification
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
    <div className="space-y-10">
      {/* Hero Louvre Noir */}
      <section className="border border-[#222222] bg-black p-8 text-white md:p-10">
        <p className="font-louvre-label text-[11px] font-semibold tracking-[0.22em] text-[#FFDB7D] uppercase">
          Défi A2TS · Mathématiques, IA &amp; Esprit Critique
        </p>
        <h1 className="font-display mt-3 text-4xl font-normal text-white md:text-5xl">
          Info ou Intox ? Authentification &amp; Proposition d&apos;Innovations
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#C6C6C6]">
          Module hybride combinant modèle mathématique pondéré (5 critères +
          marge d&apos;incertitude), détection de doublons, recherche RAG dans
          Supabase et arbitrage par LLM pour vérifier toute information ou
          nouvelle innovation proposée au musée.
        </p>

        {/* Onglets */}
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTab("analyze")}
            className={`font-louvre-label cursor-pointer rounded-full border px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors ${
              tab === "analyze"
                ? "border-[#007A7C] bg-[#007A7C] text-white"
                : "border-[#444444] bg-[#141414] text-[#C6C6C6] hover:border-white hover:text-white"
            }`}
          >
            1. Vérifier un texte (Info ou Intox)
          </button>
          <button
            type="button"
            onClick={() => setTab("propose")}
            className={`font-louvre-label cursor-pointer rounded-full border px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors ${
              tab === "propose"
                ? "border-[#007A7C] bg-[#007A7C] text-white"
                : "border-[#444444] bg-[#141414] text-[#C6C6C6] hover:border-white hover:text-white"
            }`}
          >
            2. Proposer &amp; Vérifier une innovation
          </button>
        </div>
      </section>

      {tab === "analyze" ? (
        <div className="space-y-8">
          <section className="space-y-5 border border-[#E5E5E5] bg-[#F6F6F6] p-6 md:p-8">
            <div className="space-y-2.5">
              <p className="font-louvre-label text-[11px] font-semibold tracking-[0.16em] text-[#5A5A5A] uppercase">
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
                    className="font-louvre-label cursor-pointer rounded-full border border-[#C6C6C6] bg-white px-4 py-2 text-[11px] font-semibold text-[#1A1A1A] transition-colors hover:border-black hover:bg-black hover:text-white"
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

            <Button
              type="button"
              variant="secondary"
              size="lg"
              disabled={loadingAnalyze}
              onClick={() => void runTextAnalysis()}
            >
              <Scale className="h-4 w-4" />
              {loadingAnalyze
                ? "Calcul mathématique, RAG & LLM..."
                : "Estimer la fiabilité"}
            </Button>
          </section>

          {analysisResult && (
            <div className="space-y-6">
              {/* Score + Verdict + Synthèse */}
              <section className="grid gap-6 border border-[#E5E5E5] bg-white p-6 md:grid-cols-12 md:p-8">
                <div className="border-b border-[#E5E5E5] pb-5 md:col-span-4 md:border-r md:border-b-0 md:pr-6 md:pb-0">
                  <p className="font-louvre-label text-[10px] font-semibold tracking-[0.18em] text-[#5A5A5A] uppercase">
                    Indice de fiabilité
                  </p>
                  <p className="font-display mt-2 text-6xl font-normal text-black tabular-nums">
                    {analysisResult.reliabilityScore}
                    <span className="text-xl text-[#707070]"> / 100</span>
                  </p>
                  <p className="mt-2 font-mono text-xs text-[#5A5A5A]">
                    Marge d&apos;incertitude : ± {analysisResult.uncertaintyMargin} %
                  </p>
                </div>

                <div className="space-y-3 md:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-louvre-label rounded-full px-4 py-1 text-[11px] font-semibold tracking-[0.14em] uppercase ${
                        analysisResult.verdict === "Fiable"
                          ? "bg-[#007A7C] text-white"
                          : analysisResult.verdict === "Incertain / À vérifier"
                            ? "bg-black text-[#FFDB7D]"
                            : "bg-[#9B2226] text-white"
                      }`}
                    >
                      {analysisResult.verdict}
                    </span>
                    <span className="font-louvre-label text-[11px] tracking-[0.12em] text-[#707070] uppercase">
                      {analysisResult.usedLlm
                        ? "Maths + RAG + LLM"
                        : "Maths + RAG"}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#1A1A1A]">
                    {analysisResult.aiExplanation}
                  </p>
                  {analysisResult.rejectionReason && (
                    <div className="border border-[#9B2226]/35 bg-[#FBEAEA] px-4 py-3 text-xs text-[#9B2226]">
                      <span className="font-louvre-label mr-1.5 font-semibold tracking-wider uppercase">
                        Justification du refus :
                      </span>
                      {analysisResult.rejectionReason}
                    </div>
                  )}
                  {analysisResult.supportingSources.length > 0 && (
                    <div className="border border-[#007A7C]/35 bg-[#EEF7F7] px-4 py-3 text-xs text-[#005F61]">
                      <p className="font-louvre-label font-semibold tracking-wider uppercase">
                        Sources confirmant l&apos;information
                      </p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#1A1A1A]">
                        {analysisResult.supportingSources.map((src) => (
                          <li key={src}>{src}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>

              {/* 5 critères mathématiques */}
              <section className="border border-[#E5E5E5] bg-white p-6 md:p-8">
                <h2 className="font-display text-2xl font-normal text-black">
                  Décomposition mathématique pondérée (5 critères)
                </h2>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {analysisResult.criteria.map((c) => (
                    <div
                      key={c.name}
                      className="border border-[#E5E5E5] bg-[#F6F6F6] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-louvre-label text-[11px] font-semibold tracking-wider text-black uppercase">
                          {c.name}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#007A7C]">
                          {c.score}/100 (poids {Math.round(c.weight * 100)}%)
                        </span>
                      </div>
                      <div className="mt-2 h-2 bg-[#E5E5E5]">
                        <div
                          className="h-full bg-[#007A7C]"
                          style={{ width: `${c.score}%` }}
                        />
                      </div>
                      <p className="mt-2 text-xs leading-5 text-[#5A5A5A]">
                        {c.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Indices, Incertitudes et Sources RAG */}
              <div className="grid gap-6 md:grid-cols-2">
                <section className="border border-[#E5E5E5] bg-white p-6">
                  <h3 className="font-display flex items-center gap-2 text-xl font-medium text-black">
                    <Sparkles className="h-4 w-4 text-[#007A7C]" />
                    Indices repérés
                  </h3>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-5 text-[#333333]">
                    {analysisResult.detectedClues.length > 0 ? (
                      analysisResult.detectedClues.map((clue) => (
                        <li key={clue}>{clue}</li>
                      ))
                    ) : (
                      <li>Aucun indice fort isolé.</li>
                    )}
                  </ul>
                </section>

                <section className="border border-[#C5A059]/60 bg-[#FAF4E6] p-6">
                  <h3 className="font-display flex items-center gap-2 text-xl font-medium text-black">
                    <HelpCircle className="h-4 w-4 text-[#7A5610]" />
                    Ce qui reste incertain
                  </h3>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-5 text-[#333333]">
                    {analysisResult.uncertainties.length > 0 ? (
                      analysisResult.uncertainties.map((u) => (
                        <li key={u}>{u}</li>
                      ))
                    ) : (
                      <li>Aucune zone d&apos;ombre majeure signalée.</li>
                    )}
                  </ul>
                </section>
              </div>

              {analysisResult.ragReferences.length > 0 && (
                <section className="border border-[#E5E5E5] bg-white p-6">
                  <h3 className="font-display text-xl font-medium text-black">
                    Références retrouvées dans la base du Musée (RAG)
                  </h3>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {analysisResult.ragReferences.map((ref, idx) => (
                      <div
                        key={`${ref.title}-${idx}`}
                        className="border border-[#E5E5E5] bg-[#F6F6F6] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-black">
                            {ref.title}
                          </span>
                          <span className="font-mono text-[11px] text-[#007A7C]">
                            {Math.round(ref.similarity * 100)} %
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[#5A5A5A]">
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
            className="space-y-5 border border-[#E5E5E5] bg-[#F6F6F6] p-6 md:p-8"
          >
            <div className="border-b border-[#E5E5E5] pb-4">
              <h2 className="font-display text-2xl font-normal text-black">
                Proposer une innovation dans une galerie du musée
              </h2>
              <p className="mt-1 text-xs text-[#5A5A5A]">
                Votre proposition passe par 3 contrôles : (1) détection
                mathématique + LLM de doublon sur tout le site, (2) cohérence
                interne, (3) compatibilité scientifique avec les sources RAG.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#333333] uppercase">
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
                <label className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#333333] uppercase">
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
                <label className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#333333] uppercase">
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
                <label className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#333333] uppercase">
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
              <label className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#333333] uppercase">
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
              <label className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#333333] uppercase">
                Source / DOI / Lien (optionnel mais recommandé)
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

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loadingPropose || exhibitions.length === 0}
            >
              <ShieldCheck className="h-4 w-4" />
              {loadingPropose
                ? "Vérification doublon, cohérence & LLM..."
                : "Vérifier et soumettre l'innovation"}
            </Button>
          </form>

          {proposalResult && (
            <div className="space-y-6">
              {/* Verdict global */}
              <section
                className={`border p-6 ${
                  proposalResult.accepted
                    ? "border-[#007A7C] bg-[#EEF7F7]"
                    : proposalResult.statusLabel.startsWith("Refusée")
                      ? "border-[#9B2226]/40 bg-[#FBEAEA]"
                      : "border-[#C5A059] bg-[#FAF4E6]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {proposalResult.accepted ? (
                      <CheckCircle2 className="h-6 w-6 text-[#007A7C]" />
                    ) : proposalResult.statusLabel.startsWith("Refusée") ? (
                      <XCircle className="h-6 w-6 text-[#9B2226]" />
                    ) : (
                      <AlertTriangle className="h-6 w-6 text-[#7A5610]" />
                    )}
                    <div>
                      <p className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#5A5A5A] uppercase">
                        Décision du comité Info ou Intox
                      </p>
                      <h3 className="font-display text-2xl font-normal text-black">
                        {proposalResult.statusLabel}
                      </h3>
                      {!proposalResult.accepted &&
                        proposalResult.rejectionReason && (
                          <p className="mt-1.5 text-xs font-medium text-[#9B2226]">
                            {proposalResult.rejectionReason}
                          </p>
                        )}
                    </div>
                  </div>
                  {proposalResult.savedArtifactId && (
                    <Link
                      href={`/artifacts/${proposalResult.savedArtifactId}`}
                      className="font-louvre-label inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-[11px] font-semibold tracking-wider text-white uppercase hover:bg-[#007A7C]"
                    >
                      Voir l&apos;œuvre publiée
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </section>

              {/* 3 étapes de vérification */}
              <div className="grid gap-5 md:grid-cols-3">
                {/* Étape 1 : Doublon */}
                <div className="border border-[#E5E5E5] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#007A7C] uppercase">
                      1. Anti-doublon (Maths + LLM)
                    </span>
                    <CopyCheck
                      className={`h-4 w-4 ${
                        proposalResult.duplicateCheck.hasDuplicate
                          ? "text-[#9B2226]"
                          : "text-[#007A7C]"
                      }`}
                    />
                  </div>
                  <p className="font-display mt-2 text-xl text-black">
                    {proposalResult.duplicateCheck.hasDuplicate
                      ? "Doublon détecté"
                      : "Original (non-doublon)"}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#5A5A5A]">
                    {proposalResult.duplicateCheck.llmVerdict}
                  </p>
                  {proposalResult.duplicateCheck.closestMatch && (
                    <div className="mt-3 border border-[#E5E5E5] bg-[#F6F6F6] p-2.5 text-[11px] text-[#333333]">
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

                {/* Étape 2 : Cohérence interne */}
                <div className="border border-[#E5E5E5] bg-white p-5">
                  <span className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#007A7C] uppercase">
                    2. Cohérence interne
                  </span>
                  <p className="font-display mt-2 text-xl text-black">
                    {proposalResult.internalCoherence.coherent
                      ? "Cohérente"
                      : "Incohérence détectée"}{" "}
                    ({proposalResult.internalCoherence.score}/100)
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#5A5A5A]">
                    {proposalResult.internalCoherence.explanation}
                  </p>
                </div>

                {/* Étape 3 : Sources & LLM */}
                <div className="border border-[#E5E5E5] bg-white p-5">
                  <span className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#007A7C] uppercase">
                    3. Sources &amp; Compatibilité LLM
                  </span>
                  <p className="font-display mt-2 text-xl text-black">
                    {proposalResult.sourceCompatibility.reliabilityScore}/100 (±
                    {proposalResult.sourceCompatibility.uncertaintyMargin}%)
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#5A5A5A]">
                    {proposalResult.sourceCompatibility.verdict}
                  </p>
                  {proposalResult.sourceCompatibility.supportingSources.length >
                    0 && (
                    <div className="mt-3 border border-[#007A7C]/30 bg-[#EEF7F7] p-2.5 text-[11px] text-[#005F61]">
                      <p className="font-louvre-label font-semibold uppercase">
                        Sources citées
                      </p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#1A1A1A]">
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
      <section className="border border-[#E5E5E5] bg-[#F6F6F6] p-6 md:p-8">
        <h2 className="font-display text-2xl font-normal text-black">
          Méthode mathématique, rôle de l&apos;IA et limites
        </h2>
        <div className="mt-4 grid gap-6 text-xs leading-6 text-[#333333] md:grid-cols-3">
          <div>
            <p className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#007A7C] uppercase">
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
            <p className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#007A7C] uppercase">
              Rôle du RAG &amp; du LLM (Groq)
            </p>
            <p className="mt-1.5">
              Le RAG recherche les passages indexés dans{" "}
              <code>document_chunks</code> et les œuvres de{" "}
              <code>artifacts</code>. Le LLM arbitre les nuances sémantiques
              (vrai doublon vs variante, cohérence logique et compatibilité
              scientifique).
            </p>
          </div>
          <div>
            <p className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#7A5610] uppercase">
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
