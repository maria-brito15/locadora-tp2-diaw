import { Request, Router } from "express";
import {
  Agentes,
  Automoveis,
  Avaliacoes,
  Clientes,
  Contratos,
  Pedido,
  Pedidos,
} from "../models";
import { exigirAgente, exigirCliente, exigirLogin } from "../middleware";
import { textoSemEspacos } from "../validacao";

const roteador = Router();

roteador.use("/pedidos", exigirLogin);

async function adicionarDadosRelacionadosAosPedidos(pedidos: Pedido[]) {
  const [
    todosOsClientes,
    todosOsAutomoveis,
    todosOsAgentes,
    todasAsAvaliacoes,
    todosOsContratos,
  ] = await Promise.all([
    Clientes.list(),
    Automoveis.list(),
    Agentes.list(),
    Avaliacoes.list(),
    Contratos.list(),
  ]);

  const buscarNomeDoAgente = (idDoAgente?: string) =>
    todosOsAgentes.find((agente) => agente._id === idDoAgente)?.nome ?? "—";

  return pedidos
    .sort((pedidoA, pedidoB) =>
      pedidoB.criadoEm.localeCompare(pedidoA.criadoEm),
    )
    .map((pedido) => {
      const automovelDoPedido = todosOsAutomoveis.find(
        (automovel) => automovel._id === pedido.automovelId,
      );

      return {
        ...pedido,
        clienteNome:
          todosOsClientes.find((cliente) => cliente._id === pedido.clienteId)
            ?.nome ?? "—",
        carro: automovelDoPedido
          ? `${automovelDoPedido.marca} ${automovelDoPedido.modelo} ${automovelDoPedido.ano} (${automovelDoPedido.placa})`
          : "—",
        avaliacoes: todasAsAvaliacoes
          .filter((avaliacao) => avaliacao.pedidoId === pedido._id)
          .map((avaliacao) => ({
            ...avaliacao,
            agenteNome: buscarNomeDoAgente(avaliacao.agenteId),
          })),
        contrato:
          todosOsContratos.find((contrato) => contrato.pedidoId === pedido._id) ??
          null,
      };
    });
}

// confere se a data existe de verdade
function dataExisteNoCalendario(dataNoFormatoAnoMesDia: string) {
  const dataConvertida = new Date(`${dataNoFormatoAnoMesDia}T00:00:00Z`);

  return (
    !isNaN(dataConvertida.getTime()) &&
    dataConvertida.toISOString().slice(0, 10) === dataNoFormatoAnoMesDia
  );
}

function validarDadosDoPedido(corpoDaRequisicao: any): string | null {
  const dataDeInicio = textoSemEspacos(corpoDaRequisicao.inicio);
  const dataDeFim = textoSemEspacos(corpoDaRequisicao.fim);

  if (!textoSemEspacos(corpoDaRequisicao.automovelId)) {
    return "Selecione um automóvel";
  }

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(dataDeInicio) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dataDeFim)
  ) {
    return "Informe o período de aluguel";
  }

  if (
    !dataExisteNoCalendario(dataDeInicio) ||
    !dataExisteNoCalendario(dataDeFim)
  ) {
    return "Data inválida";
  }

  if (dataDeFim < dataDeInicio) {
    return "A data final deve ser posterior à inicial";
  }

  return null;
}

async function buscarPedidoDoClienteLogado(requisicao: Request) {
  const pedidoEncontrado = await Pedidos.get(String(requisicao.params.id));

  if (
    !pedidoEncontrado ||
    pedidoEncontrado.clienteId !== requisicao.session.user!.refId
  ) {
    return null;
  }

  return pedidoEncontrado;
}

// cliente vê só os próprios pedidos
roteador.get("/pedidos", async (requisicao, resposta) => {
  const usuarioLogado = requisicao.session.user!;
  let filtroDePedidos = {};

  if (usuarioLogado.perfil === "cliente") {
    filtroDePedidos = { clienteId: usuarioLogado.refId };
  } else if (typeof requisicao.query.status === "string") {
    filtroDePedidos = { status: requisicao.query.status };
  }

  const pedidosFiltrados = await Pedidos.list(filtroDePedidos);

  resposta.json(await adicionarDadosRelacionadosAosPedidos(pedidosFiltrados));
});

roteador.get("/pedidos/:id", async (requisicao, resposta) => {
  const usuarioLogado = requisicao.session.user!;
  const pedidoEncontrado = await Pedidos.get(String(requisicao.params.id));

  if (!pedidoEncontrado) {
    return resposta.status(404).json({ erro: "Pedido não encontrado" });
  }

  if (
    usuarioLogado.perfil === "cliente" &&
    pedidoEncontrado.clienteId !== usuarioLogado.refId
  ) {
    return resposta.status(403).json({ erro: "Acesso negado" });
  }

  const [pedidoComDadosRelacionados] =
    await adicionarDadosRelacionadosAosPedidos([pedidoEncontrado]);

  resposta.json(pedidoComDadosRelacionados);
});

roteador.post("/pedidos", exigirCliente, async (requisicao, resposta) => {
  const mensagemDeErro = validarDadosDoPedido(requisicao.body);
  const idDoAutomovel = textoSemEspacos(requisicao.body.automovelId);

  if (mensagemDeErro) {
    return resposta.status(400).json({ erro: mensagemDeErro });
  }

  if (!(await Automoveis.get(idDoAutomovel))) {
    return resposta.status(400).json({ erro: "Automóvel inexistente" });
  }

  const idDoNovoPedido = await Pedidos.create({
    clienteId: requisicao.session.user!.refId,
    automovelId: idDoAutomovel,
    inicio: textoSemEspacos(requisicao.body.inicio),
    fim: textoSemEspacos(requisicao.body.fim),
    criadoEm: new Date().toISOString(),
    status: "Em análise",
  });

  resposta.status(201).json({ id: idDoNovoPedido });
});

roteador.put("/pedidos/:id", exigirCliente, async (requisicao, resposta) => {
  const pedidoDoCliente = await buscarPedidoDoClienteLogado(requisicao);

  if (!pedidoDoCliente) {
    return resposta.status(403).json({ erro: "Acesso negado" });
  }

  // só edita enquanto está em análise
  if (pedidoDoCliente.status !== "Em análise") {
    return resposta
      .status(400)
      .json({ erro: "Só é possível editar pedidos em análise" });
  }

  const mensagemDeErro = validarDadosDoPedido(requisicao.body);
  const idDoAutomovel = textoSemEspacos(requisicao.body.automovelId);

  if (mensagemDeErro) {
    return resposta.status(400).json({ erro: mensagemDeErro });
  }

  if (!(await Automoveis.get(idDoAutomovel))) {
    return resposta.status(400).json({ erro: "Automóvel inexistente" });
  }

  await Pedidos.update(pedidoDoCliente._id, {
    automovelId: idDoAutomovel,
    inicio: textoSemEspacos(requisicao.body.inicio),
    fim: textoSemEspacos(requisicao.body.fim),
  });

  resposta.json({ ok: true });
});

roteador.post(
  "/pedidos/:id/cancelar",
  exigirCliente,
  async (requisicao, resposta) => {
    const pedidoDoCliente = await buscarPedidoDoClienteLogado(requisicao);

    if (!pedidoDoCliente) {
      return resposta.status(403).json({ erro: "Acesso negado" });
    }

    if (
      pedidoDoCliente.status !== "Em análise" &&
      pedidoDoCliente.status !== "Aprovado"
    ) {
      return resposta.status(400).json({
        erro: `Pedido "${pedidoDoCliente.status}" não pode ser cancelado`,
      });
    }

    await Pedidos.update(pedidoDoCliente._id, { status: "Cancelado" });

    // cancelar também cancela o contrato de crédito
    const contratosDoPedido = await Contratos.list({
      pedidoId: pedidoDoCliente._id,
    });

    for (const contrato of contratosDoPedido) {
      await Contratos.update(contrato._id, { situacao: "Cancelado" });
    }

    resposta.json({ ok: true });
  },
);

// agente avalia; só banco pode conceder crédito
roteador.post(
  "/pedidos/:id/avaliar",
  exigirAgente,
  async (requisicao, resposta) => {
    const pedidoAvaliado = await Pedidos.get(String(requisicao.params.id));
    const agenteAvaliador = await Agentes.get(requisicao.session.user!.refId);

    if (!pedidoAvaliado || !agenteAvaliador) {
      return resposta.status(404).json({ erro: "Não encontrado" });
    }

    if (pedidoAvaliado.status !== "Em análise") {
      return resposta.status(400).json({
        erro: "Só pedidos em análise podem ser avaliados (pedido cancelado não pode ser aprovado)",
      });
    }

    const parecer = requisicao.body.parecer;
    const observacao = textoSemEspacos(requisicao.body.observacao);

    if (parecer !== "aprovado" && parecer !== "reprovado") {
      return resposta.status(400).json({ erro: "Parecer inválido" });
    }

    if (!observacao) {
      return resposta.status(400).json({ erro: "Informe a justificativa" });
    }

    const valorDoCredito = Number(requisicao.body.valor || 0);
    const prazoDoCreditoEmMeses = Number(requisicao.body.prazo || 0);
    const deveConcederCredito = parecer === "aprovado" && valorDoCredito > 0;

    if (deveConcederCredito && agenteAvaliador.tipo !== "banco") {
      return resposta.status(400).json({
        erro: "Contrato de crédito só pode ser concedido por agente do tipo banco",
      });
    }

    if (
      deveConcederCredito &&
      (!Number.isInteger(prazoDoCreditoEmMeses) || prazoDoCreditoEmMeses <= 0)
    ) {
      return resposta.status(400).json({ erro: "Informe o prazo do crédito" });
    }

    await Avaliacoes.create({
      pedidoId: pedidoAvaliado._id,
      agenteId: agenteAvaliador._id,
      data: new Date().toISOString(),
      parecer,
      observacao,
    });

    await Pedidos.update(pedidoAvaliado._id, {
      status: parecer === "aprovado" ? "Aprovado" : "Reprovado",
      agenteId: agenteAvaliador._id,
    });

    if (deveConcederCredito) {
      await Contratos.create({
        pedidoId: pedidoAvaliado._id,
        bancoId: agenteAvaliador._id,
        valor: valorDoCredito,
        prazo: prazoDoCreditoEmMeses,
        situacao: textoSemEspacos(requisicao.body.situacao) || "Concedido",
      });
    }

    resposta.json({ ok: true });
  },
);

// só pedido aprovado entra em execução
roteador.post(
  "/pedidos/:id/executar",
  exigirAgente,
  async (requisicao, resposta) => {
    const pedidoEncontrado = await Pedidos.get(String(requisicao.params.id));

    if (!pedidoEncontrado || pedidoEncontrado.status !== "Aprovado") {
      return resposta
        .status(400)
        .json({ erro: "Apenas pedidos aprovados podem entrar em execução" });
    }

    await Pedidos.update(pedidoEncontrado._id, {
      status: "Contrato em execução",
    });
    resposta.json({ ok: true });
  },
);

export default roteador;
