export type Soil =
  | "franco"
  | "franco_limoso"
  | "franco_arenoso"
  | "arcilloso"
  | "pedregoso"
  | "contaminado"
  | "sellado";

export type LandUse =
  | "humedal"
  | "matorral"
  | "bosque"
  | "agricola"
  | "industrial"
  | "urbano";

export type Protection = "no" | "interes" | "protegida";

export type IndicatorId = keyof ParcelValues;

export interface ParcelValues {
  pendiente: number | null;
  cobertura: number | null;
  agua: number | null;
  distanciaCosta: number | null;
  suelo: Soil | null;
  uso: LandUse | null;
  proteccion: Protection | null;
}

export type CompleteValues = {
  [K in keyof ParcelValues]: NonNullable<ParcelValues[K]>;
};

export type Status = "apta" | "marginal" | "no_apta" | "insuficiente";
export type CriterionState = "cumple" | "parcial" | "no_cumple" | "sin_dato";
export type NbsId = "carbono" | "bosque" | "agua" | "agro";

export interface Criterion {
  id: string;
  indicator: IndicatorId | "region";
  label: string;
  threshold: string;
  observed: string;
  state: CriterionState;
  hard: boolean;
  detail: string;
}

export interface NbsResult {
  id: NbsId;
  name: string;
  shortName: string;
  plain: string;
  status: Status;
  headline: string;
  criteria: Criterion[];
  risks: string[];
  mangrove?: string;
}

export const REGION = {
  country: "Chile",
  region: "Región de Valparaíso",
  comuna: "Puchuncaví",
  sector: "Ventanas",
  scope: "Puchuncaví / Ventanas",
};

export const RULES = {
  costaAptaM: 800,
  costaMarginalM: 2000,
  carbonoPendienteApta: 5,
  carbonoPendienteMarginal: 12,
  carbonoAguaApta: 60,
  carbonoAguaMarginal: 40,
  bosqueCoberturaApta: 45,
  bosqueCoberturaAlta: 75,
  bosquePendienteMin: 5,
  bosquePendienteAptaMax: 40,
  bosquePendienteMarginalMax: 50,
  bosqueAguaApta: 30,
  bosqueAguaMarginal: 15,
  aguaHumedo: 65,
  aguaRetencion: 30,
  aguaPendienteApta: 25,
  aguaPendienteMarginal: 40,
  agroPendienteApta: 18,
  agroPendienteMarginal: 30,
  agroAguaApta: 25,
  agroAguaMarginal: 15,
};

export const STATUS_LABEL: Record<Status, string> = {
  apta: "Apta",
  marginal: "Marginal",
  no_apta: "No apta",
  insuficiente: "Datos insuficientes",
};

export const STATE_LABEL: Record<CriterionState, string> = {
  cumple: "Cumple",
  parcial: "Parcial",
  no_cumple: "No cumple",
  sin_dato: "Sin dato",
};

export const SOIL_LABEL: Record<Soil, string> = {
  franco: "Franco",
  franco_limoso: "Franco limoso",
  franco_arenoso: "Franco arenoso",
  arcilloso: "Arcilloso",
  pedregoso: "Pedregoso o delgado",
  contaminado: "Contaminación severa",
  sellado: "Suelo sellado",
};

export const USE_LABEL: Record<LandUse, string> = {
  humedal: "Humedal costero",
  matorral: "Matorral",
  bosque: "Bosque o renoval",
  agricola: "Agrícola de secano",
  industrial: "Industrial o buffer industrial",
  urbano: "Urbano",
};

export const PROTECTION_LABEL: Record<Protection, string> = {
  no: "Sin figura de protección",
  interes: "Sitio de interés, sin figura estricta",
  protegida: "Área protegida estricta",
};

export const SOIL_OPTIONS = (Object.keys(SOIL_LABEL) as Soil[]).map((id) => ({
  id,
  label: SOIL_LABEL[id],
}));

export const USE_OPTIONS = (Object.keys(USE_LABEL) as LandUse[]).map((id) => ({
  id,
  label: USE_LABEL[id],
}));

export const PROTECTION_OPTIONS = (
  Object.keys(PROTECTION_LABEL) as Protection[]
).map((id) => ({
  id,
  label: PROTECTION_LABEL[id],
}));

export const FALLBACK: CompleteValues = {
  pendiente: 10,
  cobertura: 20,
  agua: 40,
  distanciaCosta: 1000,
  suelo: "franco",
  uso: "matorral",
  proteccion: "no",
};

export interface IndicatorMeta {
  id: IndicatorId;
  name: string;
  plain: string;
  hint: string;
  source: string;
  sourceDetail: string;
  gapMeaning: string;
}

export const INDICATORS: IndicatorMeta[] = [
  {
    id: "pendiente",
    name: "Pendiente",
    plain: "Qué tan inclinada está la parcela.",
    hint: "Carbono azul se siente cómodo hasta 5%. La restauración trabaja bien entre 5% y 40%.",
    source: "Modelo de elevación de ejemplo",
    sourceDetail:
      "Referencia habitual de esta capa: un modelo de elevación (DEM) como los que publica la IDE Chile. Aquí el porcentaje viene precargado en el escenario. No se consultó un servicio de mapas.",
    gapMeaning:
      "Sin pendiente no se puede distinguir un humedal plano de una ladera, ni saber si la faena es practicable.",
  },
  {
    id: "cobertura",
    name: "Cobertura vegetal / bosque",
    plain: "Cuánto del suelo ya tiene vegetación leñosa.",
    hint: "Bajo 45% queda espacio para restaurar. Sobre 75% conviene conservar el dosel antes que plantar en masa.",
    source: "Cobertura de ejemplo",
    sourceDetail:
      "Referencia habitual: Catastro de Bosque Nativo y formaciones vegetacionales (CONAF). El porcentaje de esta demo es un valor de ejemplo, no una clasificación satelital.",
    gapMeaning:
      "Sin cobertura no se sabe si hay que restaurar, enriquecer o dejar el bosque como está.",
  },
  {
    id: "agua",
    name: "Agua / humedad",
    plain: "Índice de humedad del suelo, de 0 (seco) a 100 (saturado).",
    hint: "El humedal costero pide 60 o más. Entre 30 y 64 hay margen para retención. Bajo 30 el establecimiento es frágil.",
    source: "Índice de humedad de ejemplo",
    sourceDetail:
      "Referencia habitual: un balance hídrico o una serie de humedad (por ejemplo antecedentes de la DGA). No es un aforo ni una calicata de esta parcela.",
    gapMeaning:
      "Sin humedad no se puede elegir entre restaurar un cuerpo de agua y proponer captación. Tampoco se sabe si las plantas sobrevivirían el verano.",
  },
  {
    id: "distanciaCosta",
    name: "Distancia a la costa",
    plain: "Metros ilustrativos hasta la línea de costa.",
    hint: "Carbono azul: apta hasta 800 m, marginal hasta 2.000 m y no apta más lejos.",
    source: "Distancia ilustrativa del escenario",
    sourceDetail:
      "Referencia habitual: la línea de costa de la cartografía oficial. El número no se midió sobre el dibujo del esquema: el esquema no tiene escala.",
    gapMeaning:
      "Sin distancia no se puede decir que la parcela sea zona costera.",
  },
  {
    id: "suelo",
    name: "Suelo",
    plain: "Clase de suelo del escenario, o una condición que excluye.",
    hint: "Contaminación severa o suelo sellado dejan la opción no apta. Si no hay dato, no se asume un suelo limpio.",
    source: "Suelo de ejemplo",
    sourceDetail:
      "Referencia habitual: cartografía de suelos (por ejemplo CIREN) y, cuando importa, un muestreo de contaminantes. Este prototipo no trae análisis de laboratorio. En Ventanas eso es decisivo.",
    gapMeaning:
      "Un vacío de suelo no se reemplaza por un promedio. En el sector industrial, asumir que el suelo está limpio sería adivinar.",
  },
  {
    id: "uso",
    name: "Uso de suelo",
    plain: "Para qué está usado el lugar en el escenario.",
    hint: "El humedal no se reforesta ni se cultiva. El uso industrial o urbano excluye estas opciones.",
    source: "Uso de suelo de ejemplo",
    sourceDetail:
      "Referencia habitual: catastros de uso de suelo. La etiqueta pertenece al escenario de prueba, no a un rol del Servicio de Impuestos Internos.",
    gapMeaning: "Sin uso de suelo no se sabe si la opción respeta el lugar.",
  },
  {
    id: "proteccion",
    name: "Área protegida",
    plain: "Si el escenario marca alguna figura de protección.",
    hint: "Una figura estricta no se convierte sola en un proyecto. Para agroforestería, excluye. Para restaurar, deja la opción en zona intermedia.",
    source: "Figura de protección de ejemplo",
    sourceDetail:
      "Referencia habitual: Registro Nacional de Áreas Protegidas y capas de sitios de interés del Ministerio del Medio Ambiente. La figura de cada parcela es simulada.",
    gapMeaning:
      "Si no se sabe si hay protección, no se declara la parcela apta: podría haber una restricción.",
  },
];

export const INDICATOR_BY_ID: Record<IndicatorId, IndicatorMeta> = Object.fromEntries(
  INDICATORS.map((item) => [item.id, item]),
) as Record<IndicatorId, IndicatorMeta>;

export const MANGROVE_NOTE =
  "Regla de esta región, no un dato de la parcela: la costa de Puchuncaví es templada y el manglar no forma parte de su ecosistema. No se completa con un número inventado. El carbono azul de esta demo se juzga sobre humedal, marisma o vegetación costera.";

export const GLOBAL_RISKS = [
  "Este resultado es indicativo y pertenece a un prototipo. No es una valoración oficial, no es asesoría legal y no constituye una aprobación ambiental, municipal ni de financiamiento.",
  "Ventanas tiene historial industrial. Una clase de suelo de ejemplo no demuestra que un predio real esté libre de contaminantes.",
  "Hacen falta acuerdo con la comunidad, claridad de quién usa el lugar y acceso. Nada de eso se calcula aquí.",
  "Chile central tiene sequía de verano. Un índice de humedad de ejemplo no asegura agua en marzo.",
  "Las reglas cubren solo Puchuncaví / Ventanas. No se trasladan a otra comuna ni a otra región.",
];

export const STEPS = [
  {
    id: "parcela",
    kicker: "Paso 1",
    nav: "Parcela",
    title: "Parcela y región",
    lead: "El ámbito está fijo en Puchuncaví / Ventanas. Elige una parcela de prueba.",
    say: "Partimos por el lugar. Esta demo no mezcla otras regiones. Las cuatro parcelas son ficticias: sirven para ensayar la historia, no son predios con dueño ni mediciones de campo.",
  },
  {
    id: "capas",
    kicker: "Paso 2",
    nav: "Capas y vacíos",
    title: "Capas, indicadores y vacíos",
    lead: "Se leen los indicadores de ejemplo. Si una capa no viene, queda el vacío y no se rellena.",
    say: "Muestra primero una parcela con datos completos y después la D. Cuando una capa no está, el casillero queda en data gap. El sistema no pone un promedio ni un «más o menos».",
  },
  {
    id: "reglas",
    kicker: "Paso 3",
    nav: "Reglas",
    title: "Reglas de soluciones basadas en la naturaleza",
    lead: "Cada opción se compara con umbrales visibles. El color no es un permiso.",
    say: "Cada solución se mira con las mismas reglas. Apta significa que, con estos datos de ejemplo, los umbrales se cumplen. No significa que una autoridad haya aprobado nada.",
  },
  {
    id: "reporte",
    kicker: "Paso 4",
    nav: "Reporte",
    title: "Reporte de viabilidad",
    lead: "Un resumen para conversar, con fuentes, riesgos y el aviso de que es indicativo.",
    say: "Cierra leyendo el aviso en voz alta: esto es indicativo. No es una valoración oficial, no es un documento legal y no aprueba nada ante la autoridad.",
  },
] as const;

export function formatIndicator(
  id: IndicatorId,
  value: ParcelValues[IndicatorId],
): string {
  if (value == null) return "Sin dato";
  if (id === "pendiente" || id === "cobertura") return `${value} %`;
  if (id === "agua") return `${value} / 100`;
  if (id === "distanciaCosta") {
    return `${Number(value).toLocaleString("es-CL")} m`;
  }
  if (id === "suelo") return SOIL_LABEL[value as Soil];
  if (id === "uso") return USE_LABEL[value as LandUse];
  return PROTECTION_LABEL[value as Protection];
}

export function valuesEqual(a: ParcelValues, b: ParcelValues): boolean {
  return (Object.keys(a) as IndicatorId[]).every((key) => a[key] === b[key]);
}

export function remember(values: ParcelValues): CompleteValues {
  return {
    pendiente: values.pendiente ?? FALLBACK.pendiente,
    cobertura: values.cobertura ?? FALLBACK.cobertura,
    agua: values.agua ?? FALLBACK.agua,
    distanciaCosta: values.distanciaCosta ?? FALLBACK.distanciaCosta,
    suelo: values.suelo ?? FALLBACK.suelo,
    uso: values.uso ?? FALLBACK.uso,
    proteccion: values.proteccion ?? FALLBACK.proteccion,
  };
}

export function listGaps(values: ParcelValues): IndicatorMeta[] {
  return INDICATORS.filter((item) => values[item.id] == null);
}
