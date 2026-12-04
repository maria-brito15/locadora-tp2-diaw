import { Router } from "express";
import {
  Agentes,
  Automoveis,
  Clientes,
  Contrato,
  Contratos,
  Pedidos,
} from "../models";
import { logado, soAgente } from "../middleware";
import { texto } from "../validacao";

const r = Router();

r.use("/contratos", logado);

// Dados aceitos no cadastro e na edição de um contrato.
interface DadosContrato {
  valor: number;
  prazo: number;
  situacao: string;
}

function ler(b: any): { erro?: string; dados?: DadosContrato } {
  const valor = Number(b.valor);
  const prazo = Number(b.prazo);
  const situacao = texto(b.situacao);

  if (valor <= 0 || !Number.isFinite(valor)) {
    return { erro: "Informe o valor financiado" };
  }

  if (!Number.isInteger(prazo) || prazo <= 0) {
    return { erro: "Informe o prazo em meses" };
  }

  if (!situacao) {
    return { erro: "Informe a situação do crédito" };
  }

  return { dados: { valor, prazo, situacao } };
}

// Acrescenta informações de pedido, cliente, automóvel e banco aos contratos.
async function enriquecer(contratos: Contrato[]) {
  const [pedidos, clientes, automoveis, agentes] = await Promise.all([
    Pedidos.list(),
    Clientes.list(),
    Automoveis.list(),
    Agentes.list(),
  ]);

  return contratos.map((contrato) => {
    const pedido = pedidos.find((item) => item._id === contrato.pedidoId);
    const automovel = automoveis.find(
      (item) => item._id === pedido?.automovelId,
    );

    return {
      ...contrato,
      bancoNome:
        agentes.find((item) => item._id === contrato.bancoId)?.nome ?? "—",
      clienteNome:
        clientes.find((item) => item._id === pedido?.clienteId)?.nome ?? "—",
      carro: automovel
        ? `${automovel.marca} ${automovel.modelo} ${automovel.ano} (${automovel.placa})`
        : "—",
      status: pedido?.status ?? "—",
    };
  });
}

// Retorna o agente somente quando a conta pertence a um banco.
async function banco(refId: string) {
  const agente = await Agentes.get(refId);

  return agente?.tipo === "banco" ? agente : null;
}

// Clientes veem apenas contratos ligados aos próprios pedidos.
r.get("/contratos", async (req, res) => {
  const usuario = req.session.user!;
  let lista = await Contratos.list();

  if (usuario.perfil === "cliente") {
    const pedidos = await Pedidos.list({ clienteId: usuario.refId });
    const idsDosPedidos = pedidos.map((pedido) => pedido._id);

    lista = lista.filter((contrato) =>
      idsDosPedidos.includes(contrato.pedidoId),
    );
  }

  res.json(await enriquecer(lista));
});

// Busca um contrato pelo ID. A rota é restrita aos agentes.
r.get("/contratos/:id", soAgente, async (req, res) => {
  const contrato = await Contratos.get(String(req.params.id));

  if (!contrato) {
    return res.status(404).json({ erro: "Contrato não encontrado" });
  }

  res.json(contrato);
});

// Somente um agente de banco pode criar contratos de crédito.
r.post("/contratos", soAgente, async (req, res) => {
  const agenteBanco = await banco(req.session.user!.refId);

  if (!agenteBanco) {
    return res.status(403).json({
      erro: "Contrato de crédito só pode ser concedido por agente do tipo banco",
    });
  }

  const { erro, dados } = ler(req.body);

  if (erro || !dados) {
    return res.status(400).json({ erro });
  }

  const pedido = await Pedidos.get(texto(req.body.pedidoId));

  if (!pedido) {
    return res.status(404).json({ erro: "Pedido não encontrado" });
  }

  if (pedido.status !== "Aprovado" && pedido.status !== "Contrato em execução") {
    return res
      .status(400)
      .json({ erro: "Só pedidos aprovados podem ter contrato de crédito" });
  }

  if ((await Contratos.list({ pedidoId: pedido._id })).length > 0) {
    return res.status(409).json({ erro: "O pedido já possui contrato" });
  }

  const id = await Contratos.create({
    pedidoId: pedido._id,
    bancoId: agenteBanco._id,
    valor: dados.valor,
    prazo: dados.prazo,
    situacao: dados.situacao,
  });

  res.status(201).json({ id });
});

// O contrato só pode ser alterado pelo banco que o concedeu.
r.put("/contratos/:id", soAgente, async (req, res) => {
  const contrato = await Contratos.get(String(req.params.id));

  if (!contrato) {
    return res.status(404).json({ erro: "Contrato não encontrado" });
  }

  if (contrato.bancoId !== req.session.user!.refId) {
    return res
      .status(403)
      .json({ erro: "Apenas o banco concedente pode alterar o contrato" });
  }

  const { erro, dados } = ler(req.body);

  if (erro || !dados) {
    return res.status(400).json({ erro });
  }

  await Contratos.update(contrato._id, dados);
  res.json({ ok: true });
});

// O contrato só pode ser excluído pelo banco que o concedeu.
r.delete("/contratos/:id", soAgente, async (req, res) => {
  const contrato = await Contratos.get(String(req.params.id));

  if (!contrato) {
    return res.status(404).json({ erro: "Contrato não encontrado" });
  }

  if (contrato.bancoId !== req.session.user!.refId) {
    return res
      .status(403)
      .json({ erro: "Apenas o banco concedente pode excluir o contrato" });
  }

  await Contratos.remove(contrato._id);
  res.json({ ok: true });
});

export default r;
