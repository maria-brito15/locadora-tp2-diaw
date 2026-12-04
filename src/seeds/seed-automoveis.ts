import { Agentes, Automoveis, Clientes } from "../models";
import { executarSeed } from "./utils";

const automoveisParaCadastrar: Array<
  [string, string, number, string, string, "empresa" | "banco" | "cliente"]
> = [
  ["Toyota", "Corolla XEi", 2023, "RTA1A01", "RENAVAM-DEMO-001", "empresa"],
  ["Hyundai", "HB20 Comfort", 2022, "RTA1A02", "RENAVAM-DEMO-002", "empresa"],
  ["Chevrolet", "Onix LT", 2024, "RTA1A03", "RENAVAM-DEMO-003", "empresa"],
  [
    "Volkswagen",
    "T-Cross 200 TSI",
    2023,
    "RTA1A04",
    "RENAVAM-DEMO-004",
    "empresa",
  ],
  ["Fiat", "Pulse Audace", 2024, "RTA1A05", "RENAVAM-DEMO-005", "empresa"],
  ["Honda", "City EXL", 2022, "RTA1A06", "RENAVAM-DEMO-006", "empresa"],
  [
    "Jeep",
    "Renegade Longitude",
    2023,
    "RTA1A07",
    "RENAVAM-DEMO-007",
    "empresa",
  ],
  ["Renault", "Kwid Zen", 2022, "RTA1A08", "RENAVAM-DEMO-008", "empresa"],
  ["Nissan", "Kicks Sense", 2024, "RTA1A09", "RENAVAM-DEMO-009", "empresa"],
  ["Chevrolet", "Tracker LT", 2023, "RTA1A10", "RENAVAM-DEMO-010", "empresa"],
  ["Toyota", "Yaris XLS", 2021, "RTA1A11", "RENAVAM-DEMO-011", "banco"],
  ["Volkswagen", "Polo Highline", 2024, "RTA1A12", "RENAVAM-DEMO-012", "banco"],
  ["Fiat", "Argo Trekking", 2022, "RTA1A13", "RENAVAM-DEMO-013", "banco"],
  ["Honda", "HR-V Touring", 2023, "RTA1A14", "RENAVAM-DEMO-014", "banco"],
  ["Hyundai", "Creta Platinum", 2024, "RTA1A15", "RENAVAM-DEMO-015", "banco"],
  ["Jeep", "Compass Sport", 2022, "RTA1A16", "RENAVAM-DEMO-016", "banco"],
  ["Ford", "Territory Titanium", 2023, "RTA1A17", "RENAVAM-DEMO-017", "banco"],
  ["BYD", "Dolphin GS", 2024, "RTA1A18", "RENAVAM-DEMO-018", "banco"],
  ["Fiat", "Cronos Drive", 2021, "RTA1A19", "RENAVAM-DEMO-019", "cliente"],
  ["Renault", "Duster Iconic", 2022, "RTA1A20", "RENAVAM-DEMO-020", "cliente"],
  [
    "Volkswagen",
    "Virtus Comfortline",
    2023,
    "RTA1A21",
    "RENAVAM-DEMO-021",
    "cliente",
  ],
  ["Chevrolet", "Spin Premier", 2021, "RTA1A22", "RENAVAM-DEMO-022", "cliente"],
  ["Honda", "Civic Touring", 2020, "RTA1A23", "RENAVAM-DEMO-023", "cliente"],
  ["Toyota", "Etios XLS", 2019, "RTA1A24", "RENAVAM-DEMO-024", "cliente"],
];

executarSeed("Automóveis", async () => {
  const [todosOsAgentes, todosOsClientes] = await Promise.all([
    Agentes.list(),
    Clientes.list(),
  ]);
  const empresas = todosOsAgentes.filter((agente) => agente.tipo === "empresa");
  const bancos = todosOsAgentes.filter((agente) => agente.tipo === "banco");

  if (!empresas.length || !bancos.length || !todosOsClientes.length)
    throw new Error("Cadastre agentes e clientes antes de executar este seed.");

  let quantidadeDeAutomoveisCriados = 0;

  for (
    let indiceDoAutomovel = 0;
    indiceDoAutomovel < automoveisParaCadastrar.length;
    indiceDoAutomovel++
  ) {
    const [marca, modelo, ano, placa, matricula, tipoDoProprietario] =
      automoveisParaCadastrar[indiceDoAutomovel];

    if ((await Automoveis.list({ placa })).length) continue;

    // distribui os donos em rodízio
    const proprietario =
      tipoDoProprietario === "empresa"
        ? empresas[indiceDoAutomovel % empresas.length]
        : tipoDoProprietario === "banco"
          ? bancos[indiceDoAutomovel % bancos.length]
          : todosOsClientes[indiceDoAutomovel % todosOsClientes.length];

    await Automoveis.create({
      marca,
      modelo,
      ano,
      placa,
      matricula,
      proprietarioTipo: tipoDoProprietario,
      proprietarioId: proprietario._id,
    });
    quantidadeDeAutomoveisCriados++;
  }
  console.log(`${quantidadeDeAutomoveisCriados} automóveis adicionados.`);
});
