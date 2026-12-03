import {
  INDICATOR_BY_ID,
  MANGROVE_NOTE,
  PROTECTION_LABEL,
  RULES,
  SOIL_LABEL,
  USE_LABEL,
  formatIndicator,
  type Criterion,
  type CriterionState,
  type LandUse,
  type NbsId,
  type NbsResult,
  type ParcelValues,
  type Status,
} from "./domain.ts";

function numericCriterion(input: {
  id: string;
  label: string;
  value: number | null;
  threshold: string;
  missing: string;
  judge: (value: number) => Pick<Criterion, "state" | "hard" | "detail">;
}): Criterion {
  const meta = INDICATOR_BY_ID[input.id as keyof ParcelValues];
  if (input.value == null) {
    return {
      id: input.id,
      indicator: meta.id,
      label: input.label,
      threshold: input.threshold,
      observed: "Sin dato",
      state: "sin_dato",
      hard: false,
      detail: input.missing,
    };
  }
  const judged = input.judge(input.value);
  return {
    id: input.id,
    indicator: meta.id,
    label: input.label,
    threshold: input.threshold,
    observed: formatIndicator(meta.id, input.value),
    ...judged,
  };
}

function soilCriterion(values: ParcelValues): Criterion {
  const threshold =
    "Hace falta una clase de suelo. Contaminación severa o suelo sellado excluyen. Pedregoso queda en zona intermedia.";
  if (values.suelo == null) {
    return {
      id: "suelo",
      indicator: "suelo",
      label: "Suelo",
      threshold,
      observed: "Sin dato",
      state: "sin_dato",
      hard: false,
      detail:
        "No hay clase de suelo. En Ventanas no se asume que esté limpio: el vacío se queda vacío.",
    };
  }
  const observed = SOIL_LABEL[values.suelo];
  if (values.suelo === "contaminado" || values.suelo === "sellado") {
    return {
      id: "suelo",
      indicator: "suelo",
      label: "Suelo",
      threshold,
      observed,
      state: "no_cumple",
      hard: true,
      detail:
        values.suelo === "contaminado"
          ? "El escenario declara contaminación severa. Con eso la opción queda fuera, sin estimar el resto."
          : "El suelo sellado no deja entrar esta solución basada en la naturaleza.",
    };
  }
  if (values.suelo === "pedregoso") {
    return {
      id: "suelo",
      indicator: "suelo",
      label: "Suelo",
      threshold,
      observed,
      state: "parcial",
      hard: false,
      detail: "Suelo delgado o pedregoso: se puede conversar, con más riesgo de que las plantas no se establezcan.",
    };
  }
  return {
    id: "suelo",
    indicator: "suelo",
    label: "Suelo",
    threshold,
    observed,
    state: "cumple",
    hard: false,
    detail: "La clase de suelo del escenario no excluye la opción. Sigue siendo un dato de ejemplo, no un laboratorio.",
  };
}

function protectionCriterion(
  values: ParcelValues,
  mode: "restaurar" | "producir",
): Criterion {
  const threshold =
    mode === "producir"
      ? "Sin figura: cumple. Sitio de interés: zona intermedia. Área protegida estricta: no apta para producir."
      : "Sin figura: cumple. Sitio de interés o área protegida: zona intermedia, porque pide acuerdo de manejo.";
  if (values.proteccion == null) {
    return {
      id: "proteccion",
      indicator: "proteccion",
      label: "Área protegida",
      threshold,
      observed: "Sin dato",
      state: "sin_dato",
      hard: false,
      detail: "No se sabe si hay una figura de protección. Sin ese dato no se declara aptitud favorable.",
    };
  }
  const observed = PROTECTION_LABEL[values.proteccion];
  if (values.proteccion === "no") {
    return {
      id: "proteccion",
      indicator: "proteccion",
      label: "Área protegida",
      threshold,
      observed,
      state: "cumple",
      hard: false,
      detail: "El escenario no marca una figura de protección.",
    };
  }
  if (values.proteccion === "protegida" && mode === "producir") {
    return {
      id: "proteccion",
      indicator: "proteccion",
      label: "Área protegida",
      threshold,
      observed,
      state: "no_cumple",
      hard: true,
      detail: "Un área protegida estricta no se usa como predio productivo en este prototipo.",
    };
  }
  return {
    id: "proteccion",
    indicator: "proteccion",
    label: "Área protegida",
    threshold,
    observed,
    state: "parcial",
    hard: false,
    detail:
      "Hay una figura o un sitio de interés. No excluye sola la restauración, pero impide tratarla como un trámite resuelto.",
  };
}

function landUseState(
  value: LandUse,
  table: Record<LandUse, CriterionState>,
): CriterionState {
  return table[value];
}

function landUseCriterion(
  values: ParcelValues,
  table: Record<LandUse, CriterionState>,
  threshold: string,
  detailFor: (state: CriterionState, use: LandUse) => string,
): Criterion {
  if (values.uso == null) {
    return {
      id: "uso",
      indicator: "uso",
      label: "Uso de suelo",
      threshold,
      observed: "Sin dato",
      state: "sin_dato",
      hard: false,
      detail: "Sin uso de suelo no se interpreta la opción.",
    };
  }
  const state = landUseState(values.uso, table);
  return {
    id: "uso",
    indicator: "uso",
    label: "Uso de suelo",
    threshold,
    observed: USE_LABEL[values.uso],
    state,
    hard: state === "no_cumple",
    detail: detailFor(state, values.uso),
  };
}

function rollup(criteria: Criterion[]): { status: Status; headline: string } {
  const fails = criteria.filter((item) => item.state === "no_cumple");
  const gaps = criteria.filter((item) => item.state === "sin_dato");
  const partials = criteria.filter((item) => item.state === "parcial");

  if (fails.length > 0) {
    const extra =
      gaps.length > 0
        ? ` Siguen sin dato: ${gaps.map((item) => item.label).join(", ")}. Esos valores no se rellenan.`
        : "";
    return {
      status: "no_apta",
      headline: `Queda fuera por: ${fails.map((item) => item.label).join(", ")}.${extra}`,
    };
  }
  if (gaps.length > 0) {
    return {
      status: "insuficiente",
      headline: `Falta información para evaluar: ${gaps.map((item) => item.label).join(", ")}. No se estima un valor ni se declara apta o marginal.`,
    };
  }
  if (partials.length > 0) {
    return {
      status: "marginal",
      headline: `Zona intermedia en: ${partials.map((item) => item.label).join(", ")}.`,
    };
  }
  return {
    status: "apta",
    headline: "Los criterios exigidos se cumplen con los datos de esta sesión.",
  };
}

function optionRisks(id: NbsId, status: Status): string[] {
  if (status === "insuficiente") {
    return [
      "No presentar esta opción como viable mientras falten las capas marcadas.",
    ];
  }
  if (status === "no_apta") {
    return [
      "Con los datos presentes la opción queda fuera. Mover un control solo ensaya el prototipo: no corrige un predio real.",
    ];
  }
  const tone =
    status === "marginal"
      ? "Marginal es una zona intermedia para conversar, no un diseño cerrado."
      : "Apta, en este prototipo, solo quiere decir que los umbrales de ejemplo se cumplen.";
  const specific: Record<NbsId, string[]> = {
    carbono: [
      "No rellenar, drenar ni plantar bosque encima del humedal.",
      "El borde costero puede tener otra norma de acceso y de propiedad. Esta demo no la consulta.",
    ],
    bosque: [
      "Conversar especies del bosque esclerófilo costero, por ejemplo quillay, litre, peumo o maitén. Es una lista para orientar, no una receta de vivero.",
      "En ladera, cuidar el suelo durante la faena para no empeorar la erosión.",
    ],
    agua: [
      "No es lo mismo restaurar un humedal que ya está húmedo que proponer captación en un secano.",
      "Las obras de agua pueden pedir permisos. Este prototipo no los tramita.",
    ],
    agro: [
      "No autoriza un cambio de uso de suelo ni un proyecto productivo.",
      "Conviene acordar con quien cultiva antes de dibujar hileras de árboles.",
    ],
  };
  return [tone, ...specific[id]];
}

function finish(
  id: NbsId,
  name: string,
  shortName: string,
  plain: string,
  criteria: Criterion[],
  mangrove?: string,
): NbsResult {
  const { status, headline } = rollup(criteria);
  return {
    id,
    name,
    shortName,
    plain,
    status,
    headline,
    criteria,
    risks: optionRisks(id, status),
    mangrove,
  };
}

function evalCarbon(values: ParcelValues): NbsResult {
  const criteria: Criterion[] = [
    numericCriterion({
      id: "distanciaCosta",
      label: "Distancia a la costa",
      value: values.distanciaCosta,
      threshold: `Apta hasta ${RULES.costaAptaM} m. Marginal hasta ${RULES.costaMarginalM.toLocaleString("es-CL")} m. Más lejos: no apta.`,
      missing: "Sin distancia no se puede llamar zona costera a la parcela.",
      judge: (value) => {
        if (value <= RULES.costaAptaM) {
          return {
            state: "cumple",
            hard: false,
            detail: "Está en la franja costera que este prototipo acepta para carbono azul.",
          };
        }
        if (value <= RULES.costaMarginalM) {
          return {
            state: "parcial",
            hard: false,
            detail: `Está más lejos de ${RULES.costaAptaM} m. Solo entra en zona intermedia, y solo si el resto acompaña.`,
          };
        }
        return {
          state: "no_cumple",
          hard: true,
          detail: "Demasiado lejos de la costa para carbono azul en esta demo.",
        };
      },
    }),
    numericCriterion({
      id: "pendiente",
      label: "Pendiente",
      value: values.pendiente,
      threshold: `Apta hasta ${RULES.carbonoPendienteApta}%. Marginal hasta ${RULES.carbonoPendienteMarginal}%. Sobre eso: no apta.`,
      missing: "Sin pendiente no se sabe si el terreno puede sostener un humedal.",
      judge: (value) => {
        if (value <= RULES.carbonoPendienteApta) {
          return { state: "cumple", hard: false, detail: "Pendiente baja, propia de una franja costera." };
        }
        if (value <= RULES.carbonoPendienteMarginal) {
          return {
            state: "parcial",
            hard: false,
            detail: "Algo inclinada para un humedal. Queda en zona intermedia.",
          };
        }
        return {
          state: "no_cumple",
          hard: false,
          detail: "Demasiado inclinada para tratarla como humedal costero.",
        };
      },
    }),
    numericCriterion({
      id: "agua",
      label: "Agua / humedad",
      value: values.agua,
      threshold: `Apta desde ${RULES.carbonoAguaApta}/100. Marginal desde ${RULES.carbonoAguaMarginal}/100. Bajo eso: no apta.`,
      missing: "Sin humedad no se afirma que exista una marisma o un humedal.",
      judge: (value) => {
        if (value >= RULES.carbonoAguaApta) {
          return { state: "cumple", hard: false, detail: "Humedad alta, coherente con un humedal costero." };
        }
        if (value >= RULES.carbonoAguaMarginal) {
          return { state: "parcial", hard: false, detail: "Humedad intermedia: no alcanza el umbral del humedal." };
        }
        return { state: "no_cumple", hard: false, detail: "Demasiado seco para carbono azul costero." };
      },
    }),
    landUseCriterion(
      values,
      {
        humedal: "cumple",
        matorral: "parcial",
        bosque: "parcial",
        agricola: "parcial",
        industrial: "no_cumple",
        urbano: "no_cumple",
      },
      "Humedal: cumple. Matorral, bosque o agrícola: zona intermedia. Industrial o urbano: no apta.",
      (state, use) => {
        if (use === "humedal") return "El uso del escenario es humedal costero.";
        if (state === "no_cumple") return "El uso industrial o urbano excluye el carbono azul.";
        return "El uso no es un humedal. Puede conversarse solo como zona intermedia.";
      },
    ),
    soilCriterion(values),
    protectionCriterion(values, "restaurar"),
  ];

  return finish(
    "carbono",
    "Carbono azul costero",
    "Carbono azul",
    "Recuperar humedal o marisma para guardar carbono en el suelo inundado. No es un manglar.",
    criteria,
    MANGROVE_NOTE,
  );
}

function evalForest(values: ParcelValues): NbsResult {
  const criteria: Criterion[] = [
    numericCriterion({
      id: "cobertura",
      label: "Cobertura vegetal / bosque",
      value: values.cobertura,
      threshold: `Bajo ${RULES.bosqueCoberturaApta}%: hay espacio para restaurar. Entre ${RULES.bosqueCoberturaApta}% y ${RULES.bosqueCoberturaAlta}%: enriquecer, no plantar en masa.`,
      missing: "Sin cobertura no se decide entre restaurar y conservar.",
      judge: (value) => {
        if (value < RULES.bosqueCoberturaApta) {
          return {
            state: "cumple",
            hard: false,
            detail: "Hay poca cobertura leñosa: el escenario deja espacio para restauración.",
          };
        }
        return {
          state: "parcial",
          hard: false,
          detail:
            value > RULES.bosqueCoberturaAlta
              ? "La cobertura ya es alta. Conviene conservar el dosel, no reforestar en masa."
              : "Ya hay bastante vegetación. La zona intermedia es enriquecer, no una plantación masiva.",
        };
      },
    }),
    numericCriterion({
      id: "pendiente",
      label: "Pendiente",
      value: values.pendiente,
      threshold: `Apta de ${RULES.bosquePendienteMin}% a ${RULES.bosquePendienteAptaMax}%. Bajo ${RULES.bosquePendienteMin}% o hasta ${RULES.bosquePendienteMarginalMax}%: zona intermedia. Sobre ${RULES.bosquePendienteMarginalMax}%: no apta.`,
      missing: "Sin pendiente no se sabe si la plantación es practicable.",
      judge: (value) => {
        if (value >= RULES.bosquePendienteMin && value <= RULES.bosquePendienteAptaMax) {
          return { state: "cumple", hard: false, detail: "La inclinación admite restauración en este prototipo." };
        }
        if (value < RULES.bosquePendienteMin) {
          return {
            state: "parcial",
            hard: false,
            detail: "Muy plana: se puede plantar, aunque otras opciones pueden calzar mejor.",
          };
        }
        if (value <= RULES.bosquePendienteMarginalMax) {
          return { state: "parcial", hard: false, detail: "Ladera fuerte: la faena y la erosión piden más cuidado." };
        }
        return { state: "no_cumple", hard: false, detail: "Demasiado empinada para esta opción en la demo." };
      },
    }),
    landUseCriterion(
      values,
      {
        humedal: "no_cumple",
        matorral: "cumple",
        bosque: "cumple",
        agricola: "parcial",
        industrial: "no_cumple",
        urbano: "no_cumple",
      },
      "Matorral o bosque: cumple. Agrícola: zona intermedia. Humedal, industrial o urbano: no apta.",
      (_state, use) => {
        if (use === "humedal") return "No se planta bosque encima de un humedal.";
        if (use === "industrial" || use === "urbano") return "El uso sellado o industrial excluye la restauración.";
        if (use === "agricola") return "En suelo agrícola la restauración queda intermedia: no es el uso principal.";
        return "El uso de matorral o bosque admite restauración.";
      },
    ),
    soilCriterion(values),
    numericCriterion({
      id: "agua",
      label: "Agua / humedad",
      value: values.agua,
      threshold: `Apta desde ${RULES.bosqueAguaApta}/100. Marginal desde ${RULES.bosqueAguaMarginal}/100. Bajo eso: no apta.`,
      missing: "Sin humedad no se afirma que las plantas sobrevivan el verano.",
      judge: (value) => {
        if (value >= RULES.bosqueAguaApta) {
          return { state: "cumple", hard: false, detail: "La humedad de ejemplo alcanza para establecer plantas." };
        }
        if (value >= RULES.bosqueAguaMarginal) {
          return { state: "parcial", hard: false, detail: "Humedad justa: el establecimiento es posible y frágil." };
        }
        return { state: "no_cumple", hard: false, detail: "Demasiado seco para dar por hecho una plantación." };
      },
    }),
    protectionCriterion(values, "restaurar"),
  ];

  return finish(
    "bosque",
    "Reforestación / restauración",
    "Restauración",
    "Volver a cubrir con bosque nativo de la costa de Chile central, donde el lugar lo permite.",
    criteria,
  );
}

function evalWater(values: ParcelValues): NbsResult {
  const criteria: Criterion[] = [
    numericCriterion({
      id: "agua",
      label: "Agua / humedad",
      value: values.agua,
      threshold: `Desde ${RULES.aguaHumedo}/100: restaurar el agua que ya está. De ${RULES.aguaRetencion} a ${RULES.aguaHumedo - 1}: retención y captación. Bajo ${RULES.aguaRetencion}: zona intermedia.`,
      missing: "Sin humedad no se elige entre restaurar un humedal y proponer captación.",
      judge: (value) => {
        if (value >= RULES.aguaHumedo) {
          return {
            state: "cumple",
            hard: false,
            detail: "Humedad alta: la lectura es restaurar el agua que ya está, no abrir una obra nueva.",
          };
        }
        if (value >= RULES.aguaRetencion) {
          return {
            state: "cumple",
            hard: false,
            detail: "Humedad intermedia: hay margen para retención y captación.",
          };
        }
        return {
          state: "parcial",
          hard: false,
          detail: "Déficit marcado. La captación es pertinente, pero el establecimiento es frágil.",
        };
      },
    }),
    numericCriterion({
      id: "pendiente",
      label: "Pendiente",
      value: values.pendiente,
      threshold: `Apta hasta ${RULES.aguaPendienteApta}%. Marginal hasta ${RULES.aguaPendienteMarginal}%. Sobre eso: no apta.`,
      missing: "Sin pendiente no se sabe si una obra de retención es practicable.",
      judge: (value) => {
        if (value <= RULES.aguaPendienteApta) {
          return { state: "cumple", hard: false, detail: "La inclinación admite retención en este prototipo." };
        }
        if (value <= RULES.aguaPendienteMarginal) {
          return { state: "parcial", hard: false, detail: "Ladera marcada: la retención queda en zona intermedia." };
        }
        return { state: "no_cumple", hard: false, detail: "Demasiado empinada para captar o restaurar agua aquí." };
      },
    }),
    landUseCriterion(
      values,
      {
        humedal: "cumple",
        matorral: "cumple",
        bosque: "cumple",
        agricola: "cumple",
        industrial: "no_cumple",
        urbano: "no_cumple",
      },
      "Humedal, matorral, bosque o agrícola: cumple. Industrial o urbano: no apta.",
      (state) =>
        state === "no_cumple"
          ? "El uso industrial o urbano excluye la restauración de agua en esta demo."
          : "El uso del escenario admite trabajar el agua.",
    ),
    soilCriterion(values),
    protectionCriterion(values, "restaurar"),
  ];

  return finish(
    "agua",
    "Captación / restauración de agua",
    "Agua",
    "Retener lluvia en la ladera o cuidar el humedal que ya está húmedo. Son obras distintas.",
    criteria,
  );
}

function evalAgro(values: ParcelValues): NbsResult {
  const criteria: Criterion[] = [
    landUseCriterion(
      values,
      {
        humedal: "no_cumple",
        matorral: "parcial",
        bosque: "parcial",
        agricola: "cumple",
        industrial: "no_cumple",
        urbano: "no_cumple",
      },
      "Agrícola: cumple. Matorral o bosque: zona intermedia. Humedal, industrial o urbano: no apta.",
      (_state, use) => {
        if (use === "agricola") return "El escenario ya es un suelo agrícola de secano.";
        if (use === "humedal") return "Un humedal no se convierte en predio agroforestal.";
        if (use === "industrial" || use === "urbano") return "El uso industrial o urbano excluye la agroforestería.";
        return "Matorral o bosque pueden conversarse, aunque la vocación principal no es el cultivo.";
      },
    ),
    numericCriterion({
      id: "pendiente",
      label: "Pendiente",
      value: values.pendiente,
      threshold: `Apta hasta ${RULES.agroPendienteApta}%. Marginal hasta ${RULES.agroPendienteMarginal}%. Sobre eso: no apta.`,
      missing: "Sin pendiente no se sabe si el cultivo con árboles es practicable.",
      judge: (value) => {
        if (value <= RULES.agroPendienteApta) {
          return { state: "cumple", hard: false, detail: "Pendiente cómoda para un arreglo agroforestal." };
        }
        if (value <= RULES.agroPendienteMarginal) {
          return { state: "parcial", hard: false, detail: "Inclinada para cultivar. Queda en zona intermedia." };
        }
        return { state: "no_cumple", hard: false, detail: "Demasiado empinada para agroforestería en esta demo." };
      },
    }),
    soilCriterion(values),
    numericCriterion({
      id: "agua",
      label: "Agua / humedad",
      value: values.agua,
      threshold: `Apta desde ${RULES.agroAguaApta}/100. Marginal desde ${RULES.agroAguaMarginal}/100. Bajo eso: no apta.`,
      missing: "Sin humedad no se afirma que un cultivo con árboles se sostenga.",
      judge: (value) => {
        if (value >= RULES.agroAguaApta) {
          return { state: "cumple", hard: false, detail: "La humedad de ejemplo alcanza el umbral agrícola." };
        }
        if (value >= RULES.agroAguaMarginal) {
          return { state: "parcial", hard: false, detail: "Humedad justa para un arreglo productivo." };
        }
        return { state: "no_cumple", hard: false, detail: "Demasiado seco para dar por hecho la agroforestería." };
      },
    }),
    protectionCriterion(values, "producir"),
  ];

  return finish(
    "agro",
    "Agroforestería / permacultura",
    "Agroforestería",
    "Combinar árboles y cultivo en un predio agrícola, sin tratar el humedal como parcela productiva.",
    criteria,
  );
}

export function evaluateParcel(values: ParcelValues): NbsResult[] {
  return [evalCarbon(values), evalForest(values), evalWater(values), evalAgro(values)];
}
