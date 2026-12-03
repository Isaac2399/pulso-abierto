import { STATE_LABEL, STATUS_LABEL } from "../lib/domain.ts";
import type { ReportModel } from "../lib/report.ts";
import { StatusPill } from "./StatusPill.tsx";

export function ReportView({
  model,
  copied,
  copyError,
  onCopy,
  onPrint,
}: {
  model: ReportModel;
  copied: boolean;
  copyError: boolean;
  onCopy: () => void;
  onPrint: () => void;
}) {
  return (
    <article className="report-sheet" id="reporte" aria-label="Reporte de viabilidad">
      <div className="report-actions no-print">
        <button type="button" className="btn" onClick={onPrint}>
          Imprimir o guardar PDF
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCopy}>
          {copied ? "Resumen copiado" : "Copiar resumen"}
        </button>
        <p className="muted">
          En el cuadro de impresión, elige «Guardar como PDF» si quieres un archivo.
        </p>
      </div>
      {copyError && (
        <p className="banner" role="status">
          No se pudo copiar solo. Selecciona el texto del reporte: está completo en esta página.
        </p>
      )}

      <header className="report-head">
        <p className="kicker">Pulso Abierto · prototipo</p>
        <h2 className="font-serif">{model.title}</h2>
        <p>{model.place}</p>
        <p>{model.when}</p>
      </header>

      <div className="disclaimer">
        <strong>Indicativo.</strong>
        <p>{model.disclaimer}</p>
      </div>

      <p className="adjusted">{model.adjustedLabel}</p>

      <dl className="facts">
        {model.facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>

      <h3>Indicadores y trazabilidad</h3>
      <div className="table-scroll">
        <table>
          <caption className="sr-only">Indicadores, calidad del dato y fuente</caption>
          <thead>
            <tr>
              <th>Indicador</th>
              <th>Valor</th>
              <th>Calidad</th>
              <th>Fuente</th>
            </tr>
          </thead>
          <tbody>
            {model.indicators.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.name}</th>
                <td>{item.value}</td>
                <td>{item.quality}</td>
                <td>
                  <strong>{item.source}</strong>
                  <span className="detail">{item.detail}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Evaluación</h3>
      {model.options.map((option) => (
        <section key={option.id} className="report-option">
          <header>
            <h4>{option.name}</h4>
            <StatusPill status={option.status} />
          </header>
          <p>{option.plain}</p>
          <p className="headline">{option.headline}</p>
          <ul>
            {option.criteria.map((criterion) => (
              <li key={criterion.id}>
                <strong>{criterion.label}: </strong>
                {criterion.observed}. {STATE_LABEL[criterion.state]}. Umbral: {criterion.threshold}
              </li>
            ))}
            {option.mangrove && (
              <li>
                <strong>Manglar: </strong>
                {STATUS_LABEL.no_apta}. {option.mangrove}
              </li>
            )}
          </ul>
          <p className="kicker">Riesgos de esta opción</p>
          <ul>
            {option.risks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ul>
        </section>
      ))}

      <h3>Riesgos de implementación y límites</h3>
      <ul className="risks">
        {model.risks.map((risk) => (
          <li key={risk}>{risk}</li>
        ))}
      </ul>
      <p className="footer-note">{model.footer}</p>
    </article>
  );
}
