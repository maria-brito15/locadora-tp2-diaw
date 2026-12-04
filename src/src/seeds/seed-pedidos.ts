import { Automoveis, Clientes, Pedidos } from "../models";
import { executarSeed, dataAtualDeslocadaEmDias } from "./utils";

const pedidosDeExemplo = [
  [0, 0, -20, -16, "Em análise"],
  [1, 1, -18, -12, "Em análise"],
  [2, 2, -15, -10, "Aprovado"],
  [3, 3, -12, -7, "Reprovado"],
  [4, 4, -10, -5, "Contrato em execução"],
  [5, 5, -8, -3, "Aprovado"],
  [6, 6, -5, 2, "Em análise"],
  [7, 7, -3, 4, "Cancelado"],
  [8, 8, -1, 6, "Em análise"],
  [9, 9, 2, 8, "Aprovado"],
  [10, 10, 4, 11, "Reprovado"],
  [11, 11, 6, 13, "Em análise"],
  [12, 12, 8, 15, "Contrato em execução"],
  [13, 13, 10, 17, "Aprovado"],
  [14, 14, 12, 19, "Em análise"],
  [15, 15, 14, 20, "Cancelado"],
  [16, 16, 16, 23, "Aprovado"],
  [17, 17, 18, 25, "Em análise"],
  [18, 18, 20, 24, "Reprovado"],
  [19, 19, 22, 28, "Aprovado"],
  [0, 20, 24, 30, "Em análise"],
  [1, 21, 26, 32, "Contrato em execução"],
  [2, 22, 28, 35, "Em análise"],
  [3, 23, 30, 36, "Aprovado"],
] as const;

executarSeed("Pedidos", async () => {
  const [todosOsClientes, todosOsAutomoveis] = await Promise.all([
    Clientes.list(),
    Automoveis.list(),
  ]);

  if (todosOsClientes.length < 20 || todosOsAutomoveis.length < 24)
    throw new Error("Execute primeiro os seeds de clientes e automóveis.");

  let quantidadeDePedidosCriados = 0;

  for (
    let indiceDoPedido = 0;
    indiceDoPedido < pedidosDeExemplo.length;
    indiceDoPedido++
  ) {
    const [
      indiceDoCliente,
      indiceDoAutomovel,
      deslocamentoDoInicioEmDias,
      deslocamentoDoFimEmDias,
      statusDoPedido,
    ] = pedidosDeExemplo[indiceDoPedido];
    const clienteDoPedido = todosOsClientes[indiceDoCliente];
    // acha o carro pela placa; se não achar, pela posição
    const automovelDoPedido =
      todosOsAutomoveis.find(
        (automovel) =>
          automovel.placa ===
          `RTA1A${String(indiceDoAutomovel + 1).padStart(2, "0")}`,
      ) ?? todosOsAutomoveis[indiceDoAutomovel];
    const dataDeInicio = dataAtualDeslocadaEmDias(deslocamentoDoInicioEmDias);
    const dataDeFim = dataAtualDeslocadaEmDias(deslocamentoDoFimEmDias);

    if (
      (
        await Pedidos.list({
          clienteId: clienteDoPedido._id,
          automovelId: automovelDoPedido._id,
          inicio: dataDeInicio,
        })
      ).length
    )
      continue;
    await Pedidos.create({
      clienteId: clienteDoPedido._id,
      automovelId: automovelDoPedido._id,
      inicio: dataDeInicio,
      fim: dataDeFim,
      criadoEm: new Date(Date.now() + indiceDoPedido * 60000).toISOString(),
      status: statusDoPedido,
    });
    quantidadeDePedidosCriados++;
  }
  console.log(
    `${quantidadeDePedidosCriados} pedidos adicionados, distribuídos entre análise, aprovação, reprovação, cancelamento e execução.`,
  );
});
