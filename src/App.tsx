import { useMemo, useState } from "react";
import { SCENARIOS, scenarioById } from "./data/scenarios.ts";
import { IndicatorPanel, QuickAdjust } from "./components/IndicatorPanel.tsx";
import { ReportView } from "./components/ReportView.tsx";
import { ResultsBoard } from "./components/ResultsBoard.tsx";
import { StatusPill } from "./components/StatusPill.tsx";
import { TerrainMap, type MapLayer } from "./components/TerrainMap.tsx";
import {
  REGION,
  STEPS,
  listGaps,
  remember,
  valuesEqual,
  type CompleteValues,
  type IndicatorId,
  type LandUse,
  type NbsId,
  type ParcelValues,
  type Protection,
  type Soil,
} from "./lib/domain.ts";
import { evaluateParcel } from "./lib/evaluate.ts";
import { buildReport, reportToText } from "./lib/report.ts";

const LAYER_FOR_STEP: MapLayer[] = ["entrada", "entrada", "resultados", "evidencia"];

export default function App() {
  const initial = SCENARIOS[0];
  const [step, setStep] = useState(0);
  const [selectedId, setSelectedId] = useState(initial.id);
  const [draft, setDraft] = useState<ParcelValues>(initial.values);
  const [memory, setMemory] = useState<CompleteValues>(remember(initial.values));
  const [layer, setLayer] = useState<MapLayer>("entrada");
  const [focusId, setFocusId] = useState<NbsId>("carbono");
  const [activeIndicator, setActiveIndicator] = useState<IndicatorId | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [live, setLive] = useState("");

  const scenario = scenarioById(selectedId);
  const results = useMemo(() => evaluateParcel(draft), [draft]);
  const adjusted = !valuesEqual(draft, scenario.values);
  const gaps = listGaps(draft);
  const model = useMemo(
    () => buildReport({ scenario, draft, results, adjusted }),
    [scenario, draft, results, adjusted],
  );
  const baseResults = useMemo(
    () => new Map(SCENARIOS.map((item) => [item.id, evaluateParcel(item.values)])),
    [],
  );

  function announce(next: ParcelValues) {
    const nextResults = evaluateParcel(next);
    setLive(
      `Viabilidad actualizada. ${nextResults
        .map((item) => `${item.shortName}: ${item.status === "insuficiente" ? "datos insuficientes" : item.status === "no_apta" ? "no apta" : item.status}`)
        .join(". ")}.`,
    );
  }

  function goTo(next: number) {
    const bounded = Math.min(STEPS.length - 1, Math.max(0, next));
    setStep(bounded);
    setLayer(LAYER_FOR_STEP[bounded] ?? "entrada");
  }

  function selectParcel(id: string) {
    const next = scenarioById(id);
    setSelectedId(next.id);
    setDraft(next.values);
    setMemory(remember(next.values));
    setActiveIndicator(null);
    announce(next.values);
  }

  function onNumeric(
    id: "pendiente" | "cobertura" | "agua" | "distanciaCosta",
    value: number,
  ) {
    setMemory((current) => ({ ...current, [id]: value }));
    setDraft((current) => ({ ...current, [id]: value }));
    announce({ ...draft, [id]: value });
  }

  function onCategory(
    id: "suelo" | "uso" | "proteccion",
    value: Soil | LandUse | Protection,
  ) {
    if (id === "suelo") {
      const soil = value as Soil;
      setMemory((current) => ({ ...current, suelo: soil }));
      setDraft((current) => ({ ...current, suelo: soil }));
      announce({ ...draft, suelo: soil });
      return;
    }
    if (id === "uso") {
      const uso = value as LandUse;
      setMemory((current) => ({ ...current, uso }));
      setDraft((current) => ({ ...current, uso }));
      announce({ ...draft, uso });
      return;
    }
    const proteccion = value as Protection;
    setMemory((current) => ({ ...current, proteccion }));
    setDraft((current) => ({ ...current, proteccion }));
    announce({ ...draft, proteccion });
  }

  function onGap(id: IndicatorId, gap: boolean) {
    const next = { ...draft, [id]: gap ? null : memory[id] };
    setDraft(next);
    announce(next);
  }

  function onActivate(id: IndicatorId) {
    setActiveIndicator((current) => (current === id ? null : id));
    setLayer("evidencia");
  }

  async function onCopy() {
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(reportToText(model));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  const current = STEPS[step];

  return (
    <div className="page">
      <p className="sr-only" aria-live="polite">{live}</p>
      <header className="hero no-print">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 48 48">
              <rect width="48" height="48" rx="14" fill="#123f3c" />
              <path d="M7 27h8l4-10 6 18 4-10h12" fill="none" stroke="#e7f3ef" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div>
            <p className="kicker">Prototipo · datos simulados</p>
            <h1 className="font-serif">Pulso Abierto</h1>
          </div>
        </div>
        <div className="hero-copy">
          <p className="eyebrow">Demo interactiva · Puchuncaví / Ventanas</p>
          <p>
            Así se lee una parcela, así se marcan los vacíos y así se ensaya si una solución
            basada en la naturaleza cabe en este lugar. Nada de esto es una medición oficial.
          </p>
        </div>
      </header>

      <nav className="stepper no-print" aria-label="Pasos de la demostración">
        {STEPS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-current={index === step ? "step" : undefined}
            aria-label={`${item.kicker}: ${item.title}`}
            onClick={() => goTo(index)}
          >
            <span>{index + 1}</span>
            {item.nav}
          </button>
        ))}
      </nav>

      <section className="live no-print" aria-label="Resultado en vivo">
        <div>
          <p className="kicker">Lectura en vivo · {scenario.letter}. {scenario.name}</p>
          <p className="live-note">
            {adjusted ? "Con ajustes de esta sesión." : "Con los valores de ejemplo."}
            {" "}Indicativo: no es una aprobación.
          </p>
        </div>
        <div className="live-pills">
          {results.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setFocusId(option.id);
                goTo(2);
              }}
            >
              <span>{option.shortName}</span>
              <StatusPill status={option.status} />
            </button>
          ))}
        </div>
      </section>

      <details className="notes no-print">
        <summary>Notas para presentar</summary>
        <p><strong>{current.kicker}. {current.title}. </strong>{current.say}</p>
      </details>

      <div className="workspace">
        <div className="workspace-map no-print">
          <TerrainMap
            selectedId={selectedId}
            layer={layer}
            focusId={focusId}
            draft={draft}
            resultsFor={(id) => (id === selectedId ? results : baseResults.get(id) ?? results)}
            activeIndicator={activeIndicator}
            scanKey={step === 1 ? `${selectedId}-capas` : ""}
            onSelect={selectParcel}
            onIndicator={onActivate}
            onLayer={setLayer}
            onFocus={(id) => {
              setFocusId(id);
              setLayer("resultados");
            }}
          />
        </div>

        <div className="workspace-side" id="paso">
          <div className="letter-row no-print" role="list" aria-label="Parcelas de prueba">
            {SCENARIOS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="listitem"
                aria-pressed={item.id === selectedId}
                className={item.gap ? "is-gap" : ""}
                onClick={() => selectParcel(item.id)}
              >
                <b>{item.letter}</b>
                <span>{item.name}</span>
              </button>
            ))}
          </div>

          {step === 0 && (
            <section className="stack no-print">
              <article className="panel region-card">
                <p className="kicker">Ámbito fijo</p>
                <h2 className="font-serif text-3xl text-sea-deep">{REGION.scope}</h2>
                <ul>
                  <li>{REGION.region}</li>
                  <li>Comuna de {REGION.comuna}</li>
                  <li>Sector {REGION.sector}</li>
                  <li>{REGION.country}</li>
                </ul>
                <p>
                  {current.lead} Las parcelas son ficticias y están dibujadas solo como referencia
                  dentro de esta comuna.
                </p>
              </article>
              <div className="parcel-list">
                {SCENARIOS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={item.id === selectedId}
                    className={item.id === selectedId ? "parcel-card is-on" : "parcel-card"}
                    onClick={() => selectParcel(item.id)}
                  >
                    <span className="letter">{item.letter}</span>
                    <span>
                      <strong>{item.name}</strong>
                      <em>{item.place}</em>
                      <span className="summary">{item.summary}</span>
                      <span className={item.gap ? "badge badge-gap" : "badge"}>
                        {item.gap ? "Trae data gaps" : "Datos de ejemplo completos"}
                      </span>
                      <span className="hint">{item.hint}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {step === 1 && (
            <div className="stack no-print">
              <article className="panel">
                <p className="kicker">{current.kicker}</p>
                <h2 className="font-serif text-3xl text-sea-deep">{current.title}</h2>
                <p>{current.lead}</p>
                {gaps.length > 0 ? (
                  <div className="banner">
                    <strong>Esta parcela no se completa sola.</strong>
                    <p>
                      Faltan {gaps.map((item) => item.name.toLowerCase()).join(", ")}.
                      Esos casilleros quedan en vacío. No hay un valor estimado detrás.
                    </p>
                  </div>
                ) : (
                  <div className="banner banner-ok">
                    <strong>Las siete capas traen un valor de ejemplo.</strong>
                    <p>Puedes borrar cualquiera con «Sin dato» para ver el freno.</p>
                  </div>
                )}
              </article>
              <IndicatorPanel
                scenario={scenario}
                draft={draft}
                memory={memory}
                adjusted={adjusted}
                activeIndicator={activeIndicator}
                onNumeric={onNumeric}
                onCategory={onCategory}
                onGap={onGap}
                onActivate={onActivate}
                onReset={() => selectParcel(scenario.id)}
              />
            </div>
          )}

          {step === 2 && (
            <div className="stack no-print">
              <article className="panel">
                <p className="kicker">{current.kicker}</p>
                <h2 className="font-serif text-3xl text-sea-deep">{current.title}</h2>
                <p>{current.lead}</p>
              </article>
              <QuickAdjust
                draft={draft}
                memory={memory}
                onNumeric={onNumeric}
                onOpenLayers={() => goTo(1)}
              />
              <ResultsBoard
                draft={draft}
                results={results}
                focusId={focusId}
                activeIndicator={activeIndicator}
                onFocus={(id) => {
                  setFocusId(id);
                  setLayer("resultados");
                }}
              />
            </div>
          )}

          {step === 3 && (
            <div className="stack no-print">
              <QuickAdjust
                draft={draft}
                memory={memory}
                onNumeric={onNumeric}
                onOpenLayers={() => goTo(1)}
              />
            </div>
          )}

          <div className={step === 3 ? "report-mount" : "report-mount print-only"}>
            <ReportView
              model={model}
              copied={copied}
              copyError={copyError}
              onCopy={() => void onCopy()}
              onPrint={() => window.print()}
            />
          </div>

          <div className="pager no-print">
            <button type="button" className="btn btn-ghost" onClick={() => goTo(step - 1)} disabled={step === 0}>
              Anterior
            </button>
            <p>{current.kicker} de {STEPS.length}</p>
            <button type="button" className="btn" onClick={() => goTo(step + 1)} disabled={step === STEPS.length - 1}>
              Siguiente
            </button>
          </div>
        </div>
      </div>

      <footer className="colophon no-print">
        Pulso Abierto · prototipo para Puchuncaví / Ventanas · parcelas ficticias · sin backend ni claves.
      </footer>
    </div>
  );
}
