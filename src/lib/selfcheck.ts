import { SCENARIOS } from "../data/scenarios.ts";
import type { NbsId, Status } from "./domain.ts";
import { evaluateParcel } from "./evaluate.ts";

const expected: Record<string, Status[]> = {
  humedal: ["apta", "no_apta", "apta", "no_apta"],
  ladera: ["no_apta", "apta", "apta", "marginal"],
  secano: ["no_apta", "marginal", "apta", "apta"],
  quebrada: ["insuficiente", "insuficiente", "insuficiente", "insuficiente"],
};

function statuses(id: string): Status[] {
  const scenario = SCENARIOS.find((item) => item.id === id);
  if (!scenario) throw new Error(`Falta ${id}`);
  return evaluateParcel(scenario.values).map((item) => item.status);
}

function assertSame(label: string, got: Status[], want: Status[]) {
  const left = got.join(",");
  const right = want.join(",");
  if (left !== right) {
    throw new Error(`${label}: se obtuvo ${left} y se esperaba ${right}`);
  }
}

for (const [id, want] of Object.entries(expected)) {
  assertSame(id, statuses(id), want);
}

const humedal = SCENARIOS.find((item) => item.id === "humedal");
const ladera = SCENARIOS.find((item) => item.id === "ladera");
const secano = SCENARIOS.find((item) => item.id === "secano");
const quebrada = SCENARIOS.find((item) => item.id === "quebrada");
if (!humedal || !ladera || !secano || !quebrada) throw new Error("Faltan escenarios");

const missingSoil = evaluateParcel({ ...humedal.values, suelo: null });
const carbon = missingSoil.find((item) => item.id === "carbono");
if (carbon?.status !== "insuficiente") {
  throw new Error("Un suelo vacío no puede dejar el carbono azul como apto.");
}

const steepDry = evaluateParcel({ ...ladera.values, agua: null });
const byId = Object.fromEntries(steepDry.map((item) => [item.id, item.status])) as Record<
  NbsId,
  Status
>;
if (byId.carbono !== "no_apta") {
  throw new Error("La ladera lejos de la costa sigue siendo no apta para carbono azul aunque falte el agua.");
}
if (byId.bosque !== "insuficiente") {
  throw new Error("Sin humedad, la restauración no puede quedar apta.");
}

const hiddenProtection = evaluateParcel({ ...secano.values, proteccion: null });
const agro = hiddenProtection.find((item) => item.id === "agro");
if (agro?.status !== "insuficiente") {
  throw new Error("Sin figura de protección, la agroforestería no puede quedar apta.");
}

const contaminated = evaluateParcel({ ...quebrada.values, suelo: "contaminado" });
if (contaminated.some((item) => item.status !== "no_apta")) {
  throw new Error("La contaminación declarada excluye aunque otras capas sigan vacías.");
}

const favorable = evaluateParcel({
  ...quebrada.values,
  cobertura: 20,
  agua: 70,
  distanciaCosta: 400,
  suelo: "franco_limoso",
  uso: "humedal",
  proteccion: "no",
  pendiente: 3,
});
const filled = Object.fromEntries(favorable.map((item) => [item.id, item.status])) as Record<
  NbsId,
  Status
>;
if (filled.carbono !== "apta" || filled.agua !== "apta") {
  throw new Error("Al simular las capas que faltaban, el humedal debe poder quedar apto.");
}
if (filled.bosque !== "no_apta" || filled.agro !== "no_apta") {
  throw new Error("Un humedal no debe quedar apto para bosque ni para agroforestería.");
}

console.log("selfcheck ok");
