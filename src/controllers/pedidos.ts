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
import { logado, soAgente, soCliente } from "../middleware";
import { texto } from "../validacao";

const r = Router();

r.use("/pedidos", logado);

// Acrescenta nomes e dados relacionados para facilitar a exibição no frontend.
async function enriquecer(pedidos: Pedido[]) {
  const [clientes, automoveis, agentes, avaliacoes, contratos] =
    await Promise.all([
      Clientes.list(),
      Automoveis.list(),
      Agentes.list(),
      Avaliacoes.list(),
      Contratos.list(),
    ]);

  const nomeDoAgente = (id?: string) =>
    agentes.find((agente) => agente._id === id)?.nome ?? "—";

  return pedidos
    .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
    .map((pedido) => {
      const automovel = automoveis.find(
        (item) => item._id === pedido.automovelId,
      );

      return {
        ...pedido,
        clienteNome:
          clientes.find((cliente) => cliente._id === pedido.clienteId)?.nome ??
          "—",
        carro: automovel
          ? `${automovel.marca} ${automovel.modelo} ${automovel.ano} (${automovel.placa})`
          : "—",
        avaliacoes: avaliacoes
          .filter((avaliacao) => avaliacao.pedidoId === pedido._id)
          .map((avaliacao) => ({
            ...avaliacao,
            agenteNome: nomeDoAgente(avaliacao.agenteId),
          })),
        contrato:
          contratos.find((contrato) => contrato.pedidoId === pedido._id) ??
          null,
      };
    });
}

// Confere se a data existe de verdade, além de verificar o formato AAAA-MM-DD.
function dataReal(data: string) {
  const valor = new Date(`${data}T00:00:00Z`);

  return !isNaN(valor.getTime()) && valor.toISOString().slice(0, 10) === data;
}

// Valida os dados necessários para criar ou editar um pedido.
function validar(b: any): string | null {
  const inicio = texto(b.inicio);
  const fim = texto(b.fim);

  if (!texto(b.automovelId)) {
    return "Selecione um automóvel";
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(inicio) || !/^\d{4}-\d{2}-\d{2}$/.test(fim)) {
    return "Informe o período de aluguel";
  }

  if (!dataReal(inicio) || !dataReal(fim)) {
    return "Data inválida";
  }

  if (fim < inicio) {
    return "A data final deve ser posterior à inicial";
  }

  return null;
}

// Retorna o pedido somente se ele pertencer ao cliente que está logado.
async function pedidoDoCliente(req: Request) {
  const pedido = await Pedidos.get(String(req.params.id));

  if (!pedido || pedido.clienteId !== req.session.user!.refId) {
    return null;
  }

  return pedido;
}

// Lista os pedidos. Clientes recebem somente os próprios registros.
r.get("/pedidos", async (req, res) => {
  const usuario = req.session.user!;
  let filtro = {};

  if (usuario.perfil === "cliente") {
    filtro = { clienteId: usuario.refId };
  } else if (typeof req.query.status === "string") {
    filtro = { status: req.query.status };
  }

  const pedidos = await Pedidos.list(filtro);

  res.json(await enriquecer(pedidos));
});

// Busca um pedido, respeitando a permissão de acesso do cliente.
r.get("/pedidos/:id", async (req, res) => {
  const usuario = req.session.user!;
  const pedido = await Pedidos.get(String(req.params.id));

  if (!pedido) {
    return res.status(404).json({ erro: "Pedido não encontrado" });
  }

  if (usuario.perfil === "cliente" && pedido.clienteId !== usuario.refId) {
    return res.status(403).json({ erro: "Acesso negado" });
  }

  const [pedidoCompleto] = await enriquecer([pedido]);

  res.json(pedidoCompleto);
});

// Um cliente pode abrir um pedido para um automóvel existente.
r.post("/pedidos", soCliente, async (req, res) => {
  const erro = validar(req.body);
  const automovelId = texto(req.body.automovelId);

  if (erro) {
    return res.status(400).json({ erro });
  }

  if (!(await Automoveis.get(automovelId))) {
    return res.status(400).json({ erro: "Automóvel inexistente" });
  }

  const id = await Pedidos.create({
    clienteId: req.session.user!.refId,
    automovelId,
    inicio: texto(req.body.inicio),
    fim: texto(req.body.fim),
    criadoEm: new Date().toISOString(),
    status: "Em análise",
  });

  res.status(201).json({ id });
});

// O cliente pode editar um pedido enquanto ele ainda está em análise.
r.put("/pedidos/:id", soCliente, async (req, res) => {
  const pedido = await pedidoDoCliente(req);

  if (!pedido) {
    return res.status(403).json({ erro: "Acesso negado" });
  }

  if (pedido.status !== "Em análise") {
    return res
      .status(400)
      .json({ erro: "Só é possível editar pedidos em análise" });
  }

  const erro = validar(req.body);
  const automovelId = texto(req.body.automovelId);

  if (erro) {
    return res.status(400).json({ erro });
  }

  if (!(await Automoveis.get(automovelId))) {
    return res.status(400).json({ erro: "Automóvel inexistente" });
  }

  await Pedidos.update(pedido._id, {
    automovelId,
    inicio: texto(req.body.inicio),
    fim: texto(req.body.fim),
  });

  res.json({ ok: true });
});

// O cliente pode cancelar pedidos que ainda não foram concluídos.
r.post("/pedidos/:id/cancelar", soCliente, async (req, res) => {
  const pedido = await pedidoDoCliente(req);

  if (!pedido) {
    return res.status(403).json({ erro: "Acesso negado" });
  }

  if (pedido.status !== "Em análise" && pedido.status !== "Aprovado") {
    return res
      .status(400)
      .json({ erro: `Pedido "${pedido.status}" não pode ser cancelado` });
  }

  await Pedidos.update(pedido._id, { status: "Cancelado" });

  // Se houver contrato de crédito, sua situação também passa para cancelado.
  const contratos = await Contratos.list({ pedidoId: pedido._id });

  for (const contrato of contratos) {
    await Contratos.update(contrato._id, { situacao: "Cancelado" });
  }

  res.json({ ok: true });
});

// Um agente avalia o pedido e pode, se for um banco, conceder crédito.
r.post("/pedidos/:id/avaliar", soAgente, async (req, res) => {
  const pedido = await Pedidos.get(String(req.params.id));
  const agente = await Agentes.get(req.session.user!.refId);

  if (!pedido || !agente) {
    return res.status(404).json({ erro: "Não encontrado" });
  }

  if (pedido.status !== "Em análise") {
    return res.status(400).json({
      erro: "Só pedidos em análise podem ser avaliados (pedido cancelado não pode ser aprovado)",
    });
  }

  const parecer = req.body.parecer;
  const observacao = texto(req.body.observacao);

  if (parecer !== "aprovado" && parecer !== "reprovado") {
    return res.status(400).json({ erro: "Parecer inválido" });
  }

  if (!observacao) {
    return res.status(400).json({ erro: "Informe a justificativa" });
  }

  const valor = Number(req.body.valor || 0);
  const prazo = Number(req.body.prazo || 0);
  const comCredito = parecer === "aprovado" && valor > 0;

  if (comCredito && agente.tipo !== "banco") {
    return res.status(400).json({
      erro: "Contrato de crédito só pode ser concedido por agente do tipo banco",
    });
  }

  if (comCredito && (!Number.isInteger(prazo) || prazo <= 0)) {
    return res.status(400).json({ erro: "Informe o prazo do crédito" });
  }

  await Avaliacoes.create({
    pedidoId: pedido._id,
    agenteId: agente._id,
    data: new Date().toISOString(),
    parecer,
    observacao,
  });

  await Pedidos.update(pedido._id, {
    status: parecer === "aprovado" ? "Aprovado" : "Reprovado",
    agenteId: agente._id,
  });

  if (comCredito) {
    await Contratos.create({
      pedidoId: pedido._id,
      bancoId: agente._id,
      valor,
      prazo,
      situacao: texto(req.body.situacao) || "Concedido",
    });
  }

  res.json({ ok: true });
});

// Após a aprovação, um agente pode iniciar a execução do contrato.
r.post("/pedidos/:id/executar", soAgente, async (req, res) => {
  const pedido = await Pedidos.get(String(req.params.id));

  if (!pedido || pedido.status !== "Aprovado") {
    return res
      .status(400)
      .json({ erro: "Apenas pedidos aprovados podem entrar em execução" });
  }

  await Pedidos.update(pedido._id, { status: "Contrato em execução" });
  res.json({ ok: true });
});

export default r;
