import { SCENARIOS } from "../data/scenarios.ts";
import {
  STATE_LABEL,
  STATUS_LABEL,
  listGaps,
  type IndicatorId,
  type NbsId,
  type NbsResult,
  type ParcelValues,
} from "../lib/domain.ts";
import { evaluateParcel } from "../lib/evaluate.ts";
import { StatusPill } from "./StatusPill.tsx";

const CATALOG = SCENARIOS.map((scenario) => ({
  scenario,
  results: evaluateParcel(scenario.values),
}));

export function ResultsBoard({
  draft,
  results,
  focusId,
  activeIndicator,
  onFocus,
}: {
  draft: ParcelValues;
  results: NbsResult[];
  focusId: NbsId;
  activeIndicator: IndicatorId | null;
  onFocus: (id: NbsId) => void;
}) {
  const gaps = listGaps(draft);
  return (
    <section className="stack" id="reglas" aria-label="Evaluación de reglas">
      <div className="panel">
        <p className="kicker">Cómo leer el estado</p>
        <ul className="how">
          <li><StatusPill status="apta" /> Los criterios exigidos se cumplen con los datos presentes.</li>
          <li><StatusPill status="marginal" /> No hay exclusión, pero algún criterio quedó en la zona intermedia.</li>
          <li><StatusPill status="no_apta" /> Un criterio presente ya deja la opción fuera.</li>
          <li><StatusPill status="insuficiente" /> Falta una capa exigida y no se adivina el resultado.</li>
        </ul>
      </div>

      {gaps.length > 0 && (
        <div className="banner" role="status">
          <strong>Hay vacíos de datos.</strong>
          <p>
            No se inventan valores para {gaps.map((item) => item.name.toLowerCase()).join(", ")}.
            Las opciones que necesitan esas capas no pueden quedar aptas ni marginales.
            Si otro dato ya las excluye, quedan no aptas y el vacío sigue escrito.
          </p>
        </div>
      )}

      <div className="result-grid">
        {results.map((option) => (
          <article
            key={option.id}
            className={focusId === option.id ? "result-card is-focus" : "result-card"}
          >
            <header>
              <div>
                <h3 className="font-serif text-2xl">{option.name}</h3>
                <p>{option.plain}</p>
              </div>
              <StatusPill status={option.status} />
            </header>
            <p className="headline">{option.headline}</p>
            <table>
              <caption className="sr-only">Criterios de {option.name}</caption>
              <thead>
                <tr>
                  <th>Criterio</th>
                  <th>Umbral</th>
                  <th>Dato</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {option.criteria.map((criterion) => (
                  <tr
                    key={criterion.id}
                    className={criterion.indicator === activeIndicator ? "is-active" : ""}
                  >
                    <th scope="row">{criterion.label}</th>
                    <td>{criterion.threshold}</td>
                    <td>{criterion.observed}</td>
                    <td>
                      <span className={`state state-${criterion.state}`}>{STATE_LABEL[criterion.state]}</span>
                      <span className="detail">{criterion.detail}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {option.mangrove && (
              <div className="mangrove">
                <StatusPill status="no_apta" />
                <div>
                  <strong>Manglar en Puchuncaví</strong>
                  <p>{option.mangrove}</p>
                </div>
              </div>
            )}
            <ul className="risks">
              {option.risks.map((risk) => (
                <li key={risk}>{risk}</li>
              ))}
            </ul>
            <button type="button" className="btn btn-ghost" onClick={() => onFocus(option.id)}>
              Ver esta opción en el esquema
            </button>
          </article>
        ))}
      </div>

      <section className="panel">
        <p className="kicker">Comparación</p>
        <h3 className="font-serif text-2xl text-sea-deep">Escenarios de referencia</h3>
        <p className="muted">
          Esta tabla usa los valores de ejemplo de cada parcela, sin los ajustes de la sesión.
          La lectura en vivo de arriba sí incluye tus cambios.
        </p>
        <div className="table-scroll">
          <table className="compare">
            <caption className="sr-only">Estados de referencia por parcela</caption>
            <thead>
              <tr>
                <th>Parcela</th>
                {CATALOG[0].results.map((option) => (
                  <th key={option.id}>{option.shortName}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CATALOG.map(({ scenario, results: base }) => (
                <tr key={scenario.id}>
                  <th scope="row">{scenario.letter}. {scenario.name}</th>
                  {base.map((option) => (
                    <td key={option.id}>{STATUS_LABEL[option.status]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
