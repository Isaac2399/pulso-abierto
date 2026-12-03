import type { Scenario } from "../data/scenarios.ts";
import {
  GLOBAL_RISKS,
  INDICATORS,
  REGION,
  STATUS_LABEL,
  formatIndicator,
  type IndicatorId,
  type NbsResult,
  type ParcelValues,
  type Status,
} from "./domain.ts";

export interface ReportIndicator {
  id: IndicatorId;
  name: string;
  value: string;
  quality: string;
  source: string;
  detail: string;
}

export interface ReportModel {
  title: string;
  disclaimer: string;
  place: string;
  when: string;
  adjustedLabel: string;
  facts: { label: string; value: string }[];
  indicators: ReportIndicator[];
  options: NbsResult[];
  risks: string[];
  footer: string;
}

const DISCLAIMER =
  "Aviso: este reporte es indicativo y forma parte de un prototipo de demostración. No es una valoración oficial, no constituye asesoría legal, no reemplaza un estudio de línea de base y no es una aprobación ambiental, municipal ni de financiamiento.";

function quality(id: IndicatorId, draft: ParcelValues, base: ParcelValues): string {
  if (draft[id] == null) return "Vacío de datos (data gap). No se imputa un valor.";
  if (draft[id] === base[id]) return "Dato de ejemplo del escenario. Simulado, no medido en campo.";
  return "Ajustado en esta sesión. Sigue siendo un valor simulado.";
}

export function buildReport(input: {
  scenario: Scenario;
  draft: ParcelValues;
  results: NbsResult[];
  adjusted: boolean;
  now?: Date;
}): ReportModel {
  const when = new Intl.DateTimeFormat("es-CL", {
    dateStyle: "long",
    timeZone: "America/Santiago",
  }).format(input.now ?? new Date());

  return {
    title: "Reporte indicativo de viabilidad",
    disclaimer: DISCLAIMER,
    place: `${REGION.scope} · ${REGION.comuna} · ${REGION.region} · ${REGION.country}`,
    when: `${when} (hora de Chile continental)`,
    adjustedLabel: input.adjusted
      ? "Valores de ejemplo de la parcela, con ajustes hechos en esta sesión."
      : "Valores de ejemplo de la parcela, sin ajustes.",
    facts: [
      { label: "Parcela", value: `${input.scenario.letter}. ${input.scenario.name}` },
      { label: "Ubicación ilustrativa", value: input.scenario.place },
      { label: "Superficie de ejemplo", value: `${input.scenario.hectares.toLocaleString("es-CL")} ha` },
      {
        label: "Coordenada ilustrativa",
        value: `${input.scenario.lat.toFixed(3)}, ${input.scenario.lon.toFixed(3)} (no es un vértice catastral)`,
      },
      { label: "Ámbito", value: "Solo Puchuncaví / Ventanas. No se mezclan otras regiones." },
    ],
    indicators: INDICATORS.map((item) => ({
      id: item.id,
      name: item.name,
      value: formatIndicator(item.id, input.draft[item.id]),
      quality: quality(item.id, input.draft, input.scenario.values),
      source: item.source,
      detail: item.sourceDetail,
    })),
    options: input.results,
    risks: GLOBAL_RISKS,
    footer:
      "Pulso Abierto · prototipo interactivo · parcelas ficticias · sin backend y sin capas en vivo. Las fuentes nombran la referencia habitual de cada indicador; ninguna fue consultada al armar este ensayo.",
  };
}

export function reportToText(model: ReportModel): string {
  const lines: string[] = [
    "Pulso Abierto — Demo interactiva (Puchuncaví / Ventanas)",
    model.title,
    model.place,
    model.when,
    "",
    model.disclaimer,
    "",
    model.adjustedLabel,
    "",
    "Parcela",
  ];
  for (const fact of model.facts) {
    lines.push(`- ${fact.label}: ${fact.value}`);
  }
  lines.push("", "Indicadores");
  for (const item of model.indicators) {
    lines.push(`- ${item.name}: ${item.value}`);
    lines.push(`  ${item.quality}`);
    lines.push(`  Fuente: ${item.source}. ${item.detail}`);
  }
  lines.push("", "Evaluación de soluciones basadas en la naturaleza");
  for (const option of model.options) {
    lines.push(`- ${option.name}: ${STATUS_LABEL[option.status]}`);
    lines.push(`  ${option.plain}`);
    lines.push(`  ${option.headline}`);
    for (const criterion of option.criteria) {
      lines.push(
        `  · ${criterion.label}: ${criterion.observed} — ${criterion.state === "sin_dato" ? "Sin dato" : criterion.state === "cumple" ? "Cumple" : criterion.state === "parcial" ? "Parcial" : "No cumple"}. Umbral: ${criterion.threshold}`,
      );
    }
    if (option.mangrove) {
      lines.push(`  · Manglar: No apta. ${option.mangrove}`);
    }
    for (const risk of option.risks) lines.push(`  Riesgo: ${risk}`);
  }
  lines.push("", "Riesgos de implementación y límites del prototipo");
  for (const risk of model.risks) lines.push(`- ${risk}`);
  lines.push("", model.footer);
  return lines.join("\n");
}

export function statusRank(status: Status): number {
  if (status === "apta") return 0;
  if (status === "marginal") return 1;
  if (status === "insuficiente") return 2;
  return 3;
}
