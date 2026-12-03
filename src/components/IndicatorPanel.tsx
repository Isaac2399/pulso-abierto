import { type Scenario } from "../data/scenarios.ts";
import {
  INDICATORS,
  PROTECTION_OPTIONS,
  SOIL_OPTIONS,
  USE_OPTIONS,
  formatIndicator,
  type CompleteValues,
  type IndicatorId,
  type ParcelValues,
  type Protection,
  type Soil,
  type LandUse,
} from "../lib/domain.ts";

const QUICK: {
  id: "pendiente" | "cobertura" | "agua" | "distanciaCosta";
  min: number;
  max: number;
  step: number;
}[] = [
  { id: "pendiente", min: 0, max: 70, step: 1 },
  { id: "cobertura", min: 0, max: 100, step: 1 },
  { id: "agua", min: 0, max: 100, step: 1 },
  { id: "distanciaCosta", min: 0, max: 8000, step: 20 },
];

export function QuickAdjust({
  draft,
  memory,
  onNumeric,
  onOpenLayers,
}: {
  draft: ParcelValues;
  memory: CompleteValues;
  onNumeric: (id: "pendiente" | "cobertura" | "agua" | "distanciaCosta", value: number) => void;
  onOpenLayers: () => void;
}) {
  return (
    <section className="panel quick" aria-label="Ajuste rápido">
      <div className="section-head">
        <div>
          <p className="kicker">Ajuste en vivo</p>
          <h2 className="font-serif text-xl text-sea-deep">Mueve un valor y mira el cambio</h2>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onOpenLayers}>
          Editar vacíos y categorías
        </button>
      </div>
      <div className="quick-grid">
        {QUICK.map((item) => {
          const meta = INDICATORS.find((indicator) => indicator.id === item.id)!;
          const missing = draft[item.id] == null;
          const shown = draft[item.id] ?? memory[item.id];
          return (
            <label key={item.id} className={missing ? "is-gap" : ""}>
              <span>
                {meta.name}
                <output>{missing ? "Sin dato" : formatIndicator(item.id, shown)}</output>
              </span>
              <input
                type="range"
                min={item.min}
                max={item.max}
                step={item.step}
                value={shown}
                disabled={missing}
                aria-valuetext={missing ? "Sin dato" : formatIndicator(item.id, shown)}
                onChange={(event) => onNumeric(item.id, Number(event.target.value))}
              />
            </label>
          );
        })}
      </div>
    </section>
  );
}

export function IndicatorPanel({
  scenario,
  draft,
  memory,
  adjusted,
  activeIndicator,
  onNumeric,
  onCategory,
  onGap,
  onActivate,
  onReset,
}: {
  scenario: Scenario;
  draft: ParcelValues;
  memory: CompleteValues;
  adjusted: boolean;
  activeIndicator: IndicatorId | null;
  onNumeric: (id: "pendiente" | "cobertura" | "agua" | "distanciaCosta", value: number) => void;
  onCategory: (id: "suelo" | "uso" | "proteccion", value: Soil | LandUse | Protection) => void;
  onGap: (id: IndicatorId, gap: boolean) => void;
  onActivate: (id: IndicatorId) => void;
  onReset: () => void;
}) {
  return (
    <section className="panel" aria-label="Indicadores de la parcela">
      <div className="section-head">
        <div>
          <p className="kicker">Datos de ejemplo</p>
          <h2 className="font-serif text-2xl text-sea-deep">Capas de esta sesión</h2>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onReset} disabled={!adjusted}>
          Volver al ejemplo
        </button>
      </div>
      <p className="muted">
        Mueve un control para ensayar. Marca «Sin dato» cuando quieras ver cómo se detiene el sistema.
        {adjusted ? " Hay ajustes respecto de la parcela." : " Estás viendo los valores de ejemplo."}
      </p>
      <ol className="readout">
        {INDICATORS.map((item, index) => {
          const value = draft[item.id];
          const missing = value == null;
          return (
            <li key={item.id} className={missing ? "is-gap" : ""}>
              <span className="idx">{index + 1}</span>
              <span>
                <strong>{item.name}</strong>
                <em>{missing ? "Vacío registrado. No se imputa." : formatIndicator(item.id, value)}</em>
              </span>
              <span className={missing ? "badge badge-gap" : "badge"}>
                {missing ? "Data gap" : "Ejemplo"}
              </span>
            </li>
          );
        })}
      </ol>

      <NumericControl
        id="pendiente"
        min={0}
        max={70}
        step={1}
        unit="%"
        draft={draft}
        memory={memory}
        active={activeIndicator === "pendiente"}
        onNumeric={onNumeric}
        onGap={onGap}
        onActivate={onActivate}
      />
      <NumericControl
        id="cobertura"
        min={0}
        max={100}
        step={1}
        unit="%"
        draft={draft}
        memory={memory}
        active={activeIndicator === "cobertura"}
        onNumeric={onNumeric}
        onGap={onGap}
        onActivate={onActivate}
      />
      <NumericControl
        id="agua"
        min={0}
        max={100}
        step={1}
        unit="/100"
        draft={draft}
        memory={memory}
        active={activeIndicator === "agua"}
        onNumeric={onNumeric}
        onGap={onGap}
        onActivate={onActivate}
      />
      <NumericControl
        id="distanciaCosta"
        min={0}
        max={8000}
        step={20}
        unit="m"
        draft={draft}
        memory={memory}
        active={activeIndicator === "distanciaCosta"}
        onNumeric={onNumeric}
        onGap={onGap}
        onActivate={onActivate}
      />

      <ChoiceControl
        id="suelo"
        options={SOIL_OPTIONS}
        draft={draft}
        memory={memory}
        active={activeIndicator === "suelo"}
        onCategory={onCategory}
        onGap={onGap}
        onActivate={onActivate}
      />
      <ChoiceControl
        id="uso"
        options={USE_OPTIONS}
        draft={draft}
        memory={memory}
        active={activeIndicator === "uso"}
        onCategory={onCategory}
        onGap={onGap}
        onActivate={onActivate}
      />
      <ChoiceControl
        id="proteccion"
        options={PROTECTION_OPTIONS}
        draft={draft}
        memory={memory}
        active={activeIndicator === "proteccion"}
        onCategory={onCategory}
        onGap={onGap}
        onActivate={onActivate}
      />
      <p className="muted">Parcela de origen: {scenario.letter}. {scenario.name}.</p>
    </section>
  );
}

function Evidence({ id, open, onActivate }: { id: IndicatorId; open: boolean; onActivate: (id: IndicatorId) => void }) {
  const meta = INDICATORS.find((item) => item.id === id);
  if (!meta) return null;
  return (
    <div className="evidence-slot">
      <button
        type="button"
        className="text-link"
        aria-expanded={open}
        onClick={() => onActivate(id)}
      >
        {open ? "Ocultar fuente" : "Ver fuente y qué pasa si falta"}
      </button>
      {open && (
        <div className="evidence-card">
          <p className="kicker">Evidencia</p>
          <h3>{meta.source}</h3>
          <p>{meta.sourceDetail}</p>
          <p><strong>Si falta: </strong>{meta.gapMeaning}</p>
        </div>
      )}
    </div>
  );
}

function NumericControl({
  id,
  min,
  max,
  step,
  unit,
  draft,
  memory,
  active,
  onNumeric,
  onGap,
  onActivate,
}: {
  id: "pendiente" | "cobertura" | "agua" | "distanciaCosta";
  min: number;
  max: number;
  step: number;
  unit: string;
  draft: ParcelValues;
  memory: CompleteValues;
  active: boolean;
  onNumeric: (id: "pendiente" | "cobertura" | "agua" | "distanciaCosta", value: number) => void;
  onGap: (id: IndicatorId, gap: boolean) => void;
  onActivate: (id: IndicatorId) => void;
}) {
  const meta = INDICATORS.find((item) => item.id === id)!;
  const missing = draft[id] == null;
  const shown = draft[id] ?? memory[id];
  return (
    <fieldset className={missing ? "control is-gap" : "control"}>
      <legend>
        {meta.name}
        <span className={missing ? "badge badge-gap" : "badge"}>{missing ? "Data gap" : "Ejemplo"}</span>
      </legend>
      <p className="plain">{meta.plain}</p>
      <div className="slider-row">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={shown}
          disabled={missing}
          aria-valuetext={missing ? "Sin dato" : formatIndicator(id, shown)}
          onChange={(event) => onNumeric(id, Number(event.target.value))}
        />
        <output>{missing ? "Sin dato" : formatIndicator(id, shown)}</output>
      </div>
      <div className="range-scale">
        <span>{min}{unit === "m" ? " m" : unit === "/100" ? "" : unit}</span>
        <span>{max.toLocaleString("es-CL")}{unit === "m" ? " m" : unit === "/100" ? "" : unit}</span>
      </div>
      <p className="hint">{meta.hint}</p>
      {missing && (
        <p className="hint">Si quitas el vacío, vuelve {formatIndicator(id, memory[id])}. Sigue siendo simulado.</p>
      )}
      <label className="gap-toggle">
        <input
          type="checkbox"
          checked={missing}
          onChange={(event) => onGap(id, event.target.checked)}
        />
        Sin dato (data gap)
      </label>
      <Evidence id={id} open={active} onActivate={onActivate} />
    </fieldset>
  );
}

function ChoiceControl({
  id,
  options,
  draft,
  memory,
  active,
  onCategory,
  onGap,
  onActivate,
}: {
  id: "suelo" | "uso" | "proteccion";
  options: { id: Soil | LandUse | Protection; label: string }[];
  draft: ParcelValues;
  memory: CompleteValues;
  active: boolean;
  onCategory: (id: "suelo" | "uso" | "proteccion", value: Soil | LandUse | Protection) => void;
  onGap: (id: IndicatorId, gap: boolean) => void;
  onActivate: (id: IndicatorId) => void;
}) {
  const meta = INDICATORS.find((item) => item.id === id)!;
  const missing = draft[id] == null;
  const current = draft[id];
  return (
    <fieldset className={missing ? "control is-gap" : "control"}>
      <legend>
        {meta.name}
        <span className={missing ? "badge badge-gap" : "badge"}>{missing ? "Data gap" : "Ejemplo"}</span>
      </legend>
      <p className="plain">{meta.plain}</p>
      <div className="choices" role="radiogroup" aria-label={meta.name}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={!missing && current === option.id}
            disabled={missing}
            className={!missing && current === option.id ? "is-on" : ""}
            onClick={() => onCategory(id, option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="hint">{meta.hint}</p>
      {missing && (
        <p className="hint">
          Si quitas el vacío, vuelve «{formatIndicator(id, memory[id])}».
        </p>
      )}
      <label className="gap-toggle">
        <input
          type="checkbox"
          checked={missing}
          onChange={(event) => onGap(id, event.target.checked)}
        />
        Sin dato (data gap)
      </label>
      <Evidence id={id} open={active} onActivate={onActivate} />
    </fieldset>
  );
}
