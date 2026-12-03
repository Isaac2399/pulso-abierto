import { SCENARIOS } from "../data/scenarios.ts";
import {
  INDICATORS,
  USE_LABEL,
  formatIndicator,
  type IndicatorId,
  type NbsId,
  type NbsResult,
  type ParcelValues,
  type Status,
} from "../lib/domain.ts";

export type MapLayer = "entrada" | "resultados" | "evidencia";

const USE_FILL: Record<NonNullable<ParcelValues["uso"]>, string> = {
  humedal: "#6ea89c",
  matorral: "#b7c48a",
  bosque: "#6d8f5c",
  agricola: "#d2c07a",
  industrial: "#c9a08a",
  urbano: "#c8c0b6",
};

function pointsOf(polygon: [number, number][]): string {
  return polygon.map(([x, y]) => `${x},${y}`).join(" ");
}

function centroid(polygon: [number, number][]): [number, number] {
  const x = polygon.reduce((sum, point) => sum + point[0], 0) / polygon.length;
  const y = polygon.reduce((sum, point) => sum + point[1], 0) / polygon.length;
  return [x, y];
}

function statusFill(status: Status): string {
  if (status === "apta") return "#1f8a5b";
  if (status === "marginal") return "#d2a04a";
  if (status === "no_apta") return "#c46b6b";
  return "url(#gapfill)";
}

function entranceFill(values: ParcelValues): string {
  if (values.uso == null) return "url(#gapfill)";
  return USE_FILL[values.uso];
}

export function TerrainMap({
  selectedId,
  layer,
  focusId,
  draft,
  resultsFor,
  activeIndicator,
  onSelect,
  onIndicator,
  onLayer,
  onFocus,
  scanKey,
}: {
  selectedId: string;
  layer: MapLayer;
  focusId: NbsId;
  draft: ParcelValues;
  resultsFor: (id: string) => NbsResult[];
  activeIndicator: IndicatorId | null;
  onSelect: (id: string) => void;
  onIndicator: (id: IndicatorId) => void;
  onLayer: (layer: MapLayer) => void;
  onFocus: (id: NbsId) => void;
  scanKey: string;
}) {
  const selected = SCENARIOS.find((item) => item.id === selectedId) ?? SCENARIOS[0];
  const focusOptions = resultsFor(selected.id);

  return (
    <section className="panel map-panel" aria-label="Esquema del terreno">
      <div className="map-toolbar">
        <div>
          <p className="kicker">Esquema ilustrado</p>
          <h2 className="font-serif text-2xl text-sea-deep">
            {selected.letter}. {selected.name}
          </h2>
          <p className="muted">{selected.place}</p>
        </div>
        <div className="segmented" role="radiogroup" aria-label="Capa del esquema">
          {(
            [
              ["entrada", "Entrada"],
              ["resultados", "Resultados por NbS"],
              ["evidencia", "Evidencia"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={layer === id}
              className={layer === id ? "is-on" : ""}
              onClick={() => onLayer(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {layer === "resultados" && (
        <div className="segmented segmented-sub" role="radiogroup" aria-label="Solución que tiñe el esquema">
          {focusOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={focusId === option.id}
              className={focusId === option.id ? "is-on" : ""}
              onClick={() => onFocus(option.id)}
            >
              {option.shortName}
            </button>
          ))}
        </div>
      )}

      <div key={scanKey || "still"} className={scanKey ? "map-frame is-scanning" : "map-frame"}>
      <svg viewBox="0 0 880 640" className="terrain" role="group" aria-label="Bahía ilustrada de Puchuncaví, sector Ventanas">
        <defs>
          <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9fd9d2" />
            <stop offset="1" stopColor="#1a6c72" />
          </linearGradient>
          <pattern id="gapfill" width="8" height="8" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill="#efe6d4" />
            <path d="M-1 7 L7 -1 M7 9 L9 7" stroke="#b08945" strokeWidth="1.2" />
          </pattern>
          <pattern id="fields" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 14 L14 0" stroke="#cbb27a" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="880" height="640" fill="#efe4d2" />
        <ellipse cx="650" cy="150" rx="190" ry="72" fill="#e6d5b6" />
        <ellipse cx="710" cy="248" rx="150" ry="56" fill="#e3d0ad" opacity="0.85" />
        <path
          d="M0 0 H270 C304 48 246 96 292 156 C346 226 248 258 304 332 C362 408 236 436 214 512 C196 572 262 604 228 640 H0 Z"
          fill="url(#sea)"
        />
        <path
          d="M270 0 C304 48 246 96 292 156 C346 226 248 258 304 332 C362 408 236 436 214 512 C196 572 262 604 228 640"
          fill="none"
          stroke="#f6ecdc"
          strokeWidth="8"
        />
        <path
          d="M700 168 C620 230 540 300 470 342 C414 374 360 408 304 470 C274 508 252 542 236 578"
          fill="none"
          stroke="#4e8e98"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M630 568 C500 528 390 508 286 492"
          fill="none"
          stroke="#c3b29a"
          strokeWidth="2"
          strokeDasharray="5 7"
        />
        <rect x="560" y="430" width="180" height="70" fill="url(#fields)" opacity="0.45" />

        <g aria-hidden="true">
          <g transform="translate(214 468)">
            <rect width="16" height="28" fill="#8d5b45" />
            <rect x="20" y="-12" width="12" height="40" fill="#a56a4e" />
            <rect x="36" y="8" width="22" height="20" fill="#8d5b45" />
          </g>
          <text x="214" y="524" fill="#6d4a38" fontSize="13" fontWeight="700">
            Ventanas
          </text>
          <text x="214" y="540" fill="#6d4a38" fontSize="11">
            referencia industrial
          </text>
          <circle cx="636" cy="566" r="5" fill="#123f3c" />
          <text x="648" y="562" fill="#123f3c" fontSize="13" fontWeight="700">
            Puchuncaví
          </text>
          <text x="648" y="578" fill="#123f3c" fontSize="11">
            pueblo, referencia
          </text>
          <text x="28" y="78" fill="#f7fffd" fontSize="14" fontWeight="700">
            Pacífico
          </text>
          <text x="28" y="96" fill="#f7fffd" fontSize="11">
            oeste
          </text>
          <g transform="translate(828 52)">
            <circle r="18" fill="#fffcf8" stroke="#e4d9cb" />
            <path d="M0 12 V-14" stroke="#123f3c" strokeWidth="1.6" />
            <path d="M0 -14 L5 -4 L-5 -4 Z" fill="#b8612f" />
            <text y="-24" textAnchor="middle" fill="#123f3c" fontSize="11" fontWeight="700">
              N
            </text>
          </g>
        </g>

        {SCENARIOS.map((scenario) => {
          const values = scenario.id === selected.id ? draft : scenario.values;
          const result = resultsFor(scenario.id).find((item) => item.id === focusId);
          const fill =
            layer === "resultados" && result
              ? statusFill(result.status)
              : entranceFill(values);
          const [cx, cy] = centroid(scenario.polygon);
          const isSelected = scenario.id === selected.id;
          return (
            <g key={scenario.id}>
              <polygon
                points={pointsOf(scenario.polygon)}
                fill={fill}
                stroke={isSelected ? "#123f3c" : "#fffaf4"}
                strokeWidth={isSelected ? 4 : 2}
                className="parcel-shape"
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                aria-label={`${scenario.letter}. ${scenario.name}. ${scenario.place}`}
                onClick={() => onSelect(scenario.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelect(scenario.id);
                  }
                }}
              />
              <text
                x={cx}
                y={cy + 5}
                textAnchor="middle"
                fill="#fffcf8"
                stroke="#123f3c"
                strokeWidth="3.5"
                paintOrder="stroke"
                fontSize="18"
                fontWeight="700"
                pointerEvents="none"
              >
                {scenario.letter}
              </text>
              {layer === "evidencia" && isSelected &&
                INDICATORS.map((item, index) => {
                  const angle = -Math.PI / 2 + (index / INDICATORS.length) * Math.PI * 2;
                  const x = cx + Math.cos(angle) * 58;
                  const y = cy + Math.sin(angle) * 46;
                  const missing = values[item.id] == null;
                  const on = activeIndicator === item.id;
                  return (
                    <g
                      key={item.id}
                      className="evidence-dot"
                      tabIndex={0}
                      role="button"
                      aria-pressed={on}
                      aria-label={`${item.name}: ${formatIndicator(item.id, values[item.id])}`}
                      onClick={() => onIndicator(item.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onIndicator(item.id);
                        }
                      }}
                    >
                      <circle
                        cx={x}
                        cy={y}
                        r={on ? 13 : 11}
                        fill={missing ? "#f4e7c8" : "#fffcf8"}
                        stroke={on ? "#123f3c" : missing ? "#a6843d" : "#0f6e68"}
                        strokeWidth="2"
                        strokeDasharray={missing ? "3 2" : undefined}
                      />
                      <text
                        x={x}
                        y={y + 4}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#123f3c"
                        pointerEvents="none"
                      >
                        {index + 1}
                      </text>
                    </g>
                  );
                })}
            </g>
          );
        })}
      </svg>
      </div>

      <div className="map-caption">
        <p>
          El dibujo no tiene escala. La distancia a la costa es un dato del escenario, no una regla sobre este esquema.
          La bahía se comparte con la comuna de Quintero; esta demo no usa datos de esa comuna.
        </p>
        <ul className="legend">
          {layer === "resultados" ? (
            <>
              <li><i className="swatch apta" /> Apta</li>
              <li><i className="swatch marginal" /> Marginal</li>
              <li><i className="swatch no" /> No apta</li>
              <li><i className="swatch gap" /> Datos insuficientes</li>
            </>
          ) : (
            <>
              <li><i className="swatch humedal" /> {USE_LABEL.humedal}</li>
              <li><i className="swatch matorral" /> {USE_LABEL.matorral}</li>
              <li><i className="swatch agricola" /> {USE_LABEL.agricola}</li>
              <li><i className="swatch gap" /> Sin uso o sin dato</li>
            </>
          )}
        </ul>
        <p className="muted">
          {layer === "resultados"
            ? "La parcela elegida usa los valores de esta sesión. Las otras tres conservan sus valores de ejemplo."
            : layer === "evidencia"
              ? "Pulsa un número para ver la fuente de ese indicador. El borde punteado es un vacío."
              : "Pulsa una letra para cambiar de parcela. El complejo industrial y el pueblo son contexto, no parcelas."}
        </p>
      </div>
    </section>
  );
}
