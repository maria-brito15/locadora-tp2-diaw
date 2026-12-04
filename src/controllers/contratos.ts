import { Router } from "express";
import {
  Agentes,
  Automoveis,
  Clientes,
  Contrato,
  Contratos,
  Pedidos,
} from "../models";
import { exigirAgente, exigirLogin } from "../middleware";
import { textoSemEspacos } from "../validacao";

const roteador = Router();

roteador.use("/contratos", exigirLogin);

interface DadosDoContrato {
  valor: number;
  prazo: number;
  situacao: string;
}

function validarDadosDoContrato(corpoDaRequisicao: any): {
  mensagemDeErro?: string;
  dadosValidados?: DadosDoContrato;
} {
  const valorFinanciado = Number(corpoDaRequisicao.valor);
  const prazoEmMeses = Number(corpoDaRequisicao.prazo);
  const situacaoDoCredito = textoSemEspacos(corpoDaRequisicao.situacao);

  if (valorFinanciado <= 0 || !Number.isFinite(valorFinanciado)) {
    return { mensagemDeErro: "Informe o valor financiado" };
  }

  if (!Number.isInteger(prazoEmMeses) || prazoEmMeses <= 0) {
    return { mensagemDeErro: "Informe o prazo em meses" };
  }

  if (!situacaoDoCredito) {
    return { mensagemDeErro: "Informe a situação do crédito" };
  }

  return {
    dadosValidados: {
      valor: valorFinanciado,
      prazo: prazoEmMeses,
      situacao: situacaoDoCredito,
    },
  };
}

async function adicionarDadosRelacionadosAosContratos(
  contratos: Contrato[],
) {
  const [todosOsPedidos, todosOsClientes, todosOsAutomoveis, todosOsAgentes] =
    await Promise.all([
      Pedidos.list(),
      Clientes.list(),
      Automoveis.list(),
      Agentes.list(),
    ]);

  return contratos.map((contrato) => {
    const pedidoDoContrato = todosOsPedidos.find(
      (pedido) => pedido._id === contrato.pedidoId,
    );
    const automovelDoPedido = todosOsAutomoveis.find(
      (automovel) => automovel._id === pedidoDoContrato?.automovelId,
    );

    return {
      ...contrato,
      bancoNome:
        todosOsAgentes.find((agente) => agente._id === contrato.bancoId)
          ?.nome ?? "—",
      clienteNome:
        todosOsClientes.find(
          (cliente) => cliente._id === pedidoDoContrato?.clienteId,
        )?.nome ?? "—",
      carro: automovelDoPedido
        ? `${automovelDoPedido.marca} ${automovelDoPedido.modelo} ${automovelDoPedido.ano} (${automovelDoPedido.placa})`
        : "—",
      status: pedidoDoContrato?.status ?? "—",
    };
  });
}

// só banco pode conceder crédito
async function buscarAgenteSeForBanco(idDoAgente: string) {
  const agenteEncontrado = await Agentes.get(idDoAgente);

  return agenteEncontrado?.tipo === "banco" ? agenteEncontrado : null;
}

// cliente vê só os contratos dos próprios pedidos
roteador.get("/contratos", async (requisicao, resposta) => {
  const usuarioLogado = requisicao.session.user!;
  let contratosVisiveis = await Contratos.list();

  if (usuarioLogado.perfil === "cliente") {
    const pedidosDoCliente = await Pedidos.list({
      clienteId: usuarioLogado.refId,
    });
    const idsDosPedidosDoCliente = pedidosDoCliente.map(
      (pedido) => pedido._id,
    );

    contratosVisiveis = contratosVisiveis.filter((contrato) =>
      idsDosPedidosDoCliente.includes(contrato.pedidoId),
    );
  }

  resposta.json(await adicionarDadosRelacionadosAosContratos(contratosVisiveis));
});

roteador.get("/contratos/:id", exigirAgente, async (requisicao, resposta) => {
  const contratoEncontrado = await Contratos.get(String(requisicao.params.id));

  if (!contratoEncontrado) {
    return resposta.status(404).json({ erro: "Contrato não encontrado" });
  }

  resposta.json(contratoEncontrado);
});

roteador.post("/contratos", exigirAgente, async (requisicao, resposta) => {
  const bancoConcedente = await buscarAgenteSeForBanco(
    requisicao.session.user!.refId,
  );

  if (!bancoConcedente) {
    return resposta.status(403).json({
      erro: "Contrato de crédito só pode ser concedido por agente do tipo banco",
    });
  }

  const { mensagemDeErro, dadosValidados } = validarDadosDoContrato(
    requisicao.body,
  );

  if (mensagemDeErro || !dadosValidados) {
    return resposta.status(400).json({ erro: mensagemDeErro });
  }

  const pedidoDoContrato = await Pedidos.get(
    textoSemEspacos(requisicao.body.pedidoId),
  );

  if (!pedidoDoContrato) {
    return resposta.status(404).json({ erro: "Pedido não encontrado" });
  }

  if (
    pedidoDoContrato.status !== "Aprovado" &&
    pedidoDoContrato.status !== "Contrato em execução"
  ) {
    return resposta
      .status(400)
      .json({ erro: "Só pedidos aprovados podem ter contrato de crédito" });
  }

  if ((await Contratos.list({ pedidoId: pedidoDoContrato._id })).length > 0) {
    return resposta.status(409).json({ erro: "O pedido já possui contrato" });
  }

  const idDoNovoContrato = await Contratos.create({
    pedidoId: pedidoDoContrato._id,
    bancoId: bancoConcedente._id,
    valor: dadosValidados.valor,
    prazo: dadosValidados.prazo,
    situacao: dadosValidados.situacao,
  });

  resposta.status(201).json({ id: idDoNovoContrato });
});

// só o banco concedente pode alterar
roteador.put("/contratos/:id", exigirAgente, async (requisicao, resposta) => {
  const contratoEncontrado = await Contratos.get(String(requisicao.params.id));

  if (!contratoEncontrado) {
    return resposta.status(404).json({ erro: "Contrato não encontrado" });
  }

  if (contratoEncontrado.bancoId !== requisicao.session.user!.refId) {
    return resposta
      .status(403)
      .json({ erro: "Apenas o banco concedente pode alterar o contrato" });
  }

  const { mensagemDeErro, dadosValidados } = validarDadosDoContrato(
    requisicao.body,
  );

  if (mensagemDeErro || !dadosValidados) {
    return resposta.status(400).json({ erro: mensagemDeErro });
  }

  await Contratos.update(contratoEncontrado._id, dadosValidados);
  resposta.json({ ok: true });
});

// só o banco concedente pode excluir
roteador.delete(
  "/contratos/:id",
  exigirAgente,
  async (requisicao, resposta) => {
    const contratoEncontrado = await Contratos.get(
      String(requisicao.params.id),
    );

    if (!contratoEncontrado) {
      return resposta.status(404).json({ erro: "Contrato não encontrado" });
    }

    if (contratoEncontrado.bancoId !== requisicao.session.user!.refId) {
      return resposta
        .status(403)
        .json({ erro: "Apenas o banco concedente pode excluir o contrato" });
    }

    await Contratos.remove(contratoEncontrado._id);
    resposta.json({ ok: true });
  },
);

export default roteador;
