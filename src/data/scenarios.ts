import type { ParcelValues } from "../lib/domain.ts";

export interface Scenario {
  id: string;
  letter: string;
  name: string;
  place: string;
  summary: string;
  hint: string;
  hectares: number;
  lat: number;
  lon: number;
  gap: boolean;
  values: ParcelValues;
  polygon: [number, number][];
}

export const SCENARIOS: Scenario[] = [
  {
    id: "humedal",
    letter: "A",
    name: "Humedal costero",
    place: "Borde norte del sector Ventanas",
    summary:
      "Franja baja junto a la costa, con humedad alta, suelo franco limoso y uso de humedal. Trae todas las capas.",
    hint: "Úsala para mostrar un caso completo, sin adivinar.",
    hectares: 6.4,
    lat: -32.728,
    lon: -71.479,
    gap: false,
    values: {
      pendiente: 2,
      cobertura: 22,
      agua: 82,
      distanciaCosta: 180,
      suelo: "franco_limoso",
      uso: "humedal",
      proteccion: "no",
    },
    polygon: [
      [308, 156],
      [404, 132],
      [452, 196],
      [392, 252],
      [304, 226],
    ],
  },
  {
    id: "ladera",
    letter: "B",
    name: "Ladera con renoval",
    place: "Interior de la comuna de Puchuncaví",
    summary:
      "Ladera con matorral y restos de bosque esclerófilo. Está lejos del mar. Sirve para restauración y agua.",
    hint: "Úsala para mostrar un sí en ladera y un no junto al mar.",
    hectares: 11.2,
    lat: -32.716,
    lon: -71.432,
    gap: false,
    values: {
      pendiente: 22,
      cobertura: 18,
      agua: 36,
      distanciaCosta: 3400,
      suelo: "franco",
      uso: "matorral",
      proteccion: "no",
    },
    polygon: [
      [528, 108],
      [692, 86],
      [742, 168],
      [636, 220],
      [520, 188],
    ],
  },
  {
    id: "secano",
    letter: "C",
    name: "Secano agrícola",
    place: "Suelo agrícola de prueba, al sureste",
    summary:
      "Predio casi plano, con poca cobertura leñosa y humedad moderada. El uso del escenario es agrícola.",
    hint: "Úsala para mostrar agroforestería en suelo de cultivo.",
    hectares: 8.7,
    lat: -32.755,
    lon: -71.441,
    gap: false,
    values: {
      pendiente: 9,
      cobertura: 8,
      agua: 34,
      distanciaCosta: 4200,
      suelo: "franco_arenoso",
      uso: "agricola",
      proteccion: "no",
    },
    polygon: [
      [548, 392],
      [742, 362],
      [776, 468],
      [572, 494],
    ],
  },
  {
    id: "quebrada",
    letter: "D",
    name: "Quebrada con vacíos",
    place: "Cerca del sector industrial de Ventanas",
    summary:
      "Matorral junto a una quebrada. A propósito no trae cobertura, humedad, suelo ni figura de protección.",
    hint: "Úsala para mostrar cómo el data gap frena una respuesta favorable.",
    hectares: 3.1,
    lat: -32.743,
    lon: -71.486,
    gap: true,
    values: {
      pendiente: 7,
      cobertura: null,
      agua: null,
      distanciaCosta: 920,
      suelo: null,
      uso: "matorral",
      proteccion: null,
    },
    polygon: [
      [348, 318],
      [458, 296],
      [492, 378],
      [372, 402],
    ],
  },
];

export function scenarioById(id: string): Scenario {
  const found = SCENARIOS.find((item) => item.id === id);
  if (!found) throw new Error(`Parcela desconocida: ${id}`);
  return found;
}
