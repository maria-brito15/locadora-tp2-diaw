import { Router } from "express";
import { Agentes, Automovel, Automoveis, Clientes, Pedidos } from "../models";
import { logado, soAgente } from "../middleware";
import { texto } from "../validacao";

const r = Router();

// Qualquer usuário autenticado pode consultar os automóveis.
r.use("/automoveis", logado);

// Monta as opções de proprietário usadas no formulário de automóveis.
async function donos() {
  const [clientes, agentes] = await Promise.all([
    Clientes.list(),
    Agentes.list(),
  ]);

  const donosClientes = clientes.map((cliente) => ({
    v: `cliente:${cliente._id}`,
    t: `Cliente — ${cliente.nome}`,
  }));

  const donosAgentes = agentes.map((agente) => ({
    v: `${agente.tipo}:${agente._id}`,
    t: `${agente.tipo === "banco" ? "Banco" : "Empresa"} — ${agente.nome}`,
  }));

  return [...donosClientes, ...donosAgentes];
}

// Confere os dados do automóvel e verifica se o proprietário existe.
function ler(
  b: any,
  listaDeDonos: { v: string }[],
): { erro?: string; dados?: Omit<Automovel, "_id"> } {
  const camposObrigatorios = [
    "marca",
    "modelo",
    "ano",
    "placa",
    "matricula",
    "proprietario",
  ];

  for (const campo of camposObrigatorios) {
    const valor = typeof b[campo] === "number" ? String(b[campo]) : b[campo];

    if (!texto(valor)) {
      return { erro: `Campo "${campo}" é obrigatório` };
    }
  }

  const ano = Number(b.ano);

  if (!Number.isInteger(ano) || ano < 1900 || ano > 2100) {
    return { erro: "Ano inválido" };
  }

  const proprietario = texto(b.proprietario);
  const existeProprietario = listaDeDonos.some(
    (dono) => dono.v === proprietario,
  );

  if (!existeProprietario) {
    return { erro: "Proprietário inválido (cliente, empresa ou banco)" };
  }

  const [tipo, id] = proprietario.split(":");

  return {
    dados: {
      marca: texto(b.marca),
      modelo: texto(b.modelo),
      ano,
      placa: texto(b.placa).toUpperCase(),
      matricula: texto(b.matricula),
      proprietarioTipo: tipo as Automovel["proprietarioTipo"],
      proprietarioId: id,
    },
  };
}

// Lista os automóveis e inclui o nome do proprietário para exibição.
r.get("/automoveis", async (_req, res) => {
  const listaDeDonos = await donos();
  const automoveis = await Automoveis.list();

  const resultado = automoveis.map((automovel) => {
    const chave = `${automovel.proprietarioTipo}:${automovel.proprietarioId}`;
    const dono = listaDeDonos.find((item) => item.v === chave);

    return {
      ...automovel,
      proprietarioNome: dono?.t ?? "—",
    };
  });

  res.json(resultado);
});

// A lista de proprietários é usada somente por agentes no formulário.
r.get("/automoveis/donos", soAgente, async (_req, res) => {
  res.json(await donos());
});

// Busca os dados de um automóvel para preencher o formulário de edição.
r.get("/automoveis/:id", soAgente, async (req, res) => {
  const automovel = await Automoveis.get(String(req.params.id));

  if (!automovel) {
    return res.status(404).json({ erro: "Automóvel não encontrado" });
  }

  res.json({
    ...automovel,
    proprietario: `${automovel.proprietarioTipo}:${automovel.proprietarioId}`,
  });
});

// Somente agentes podem cadastrar e editar automóveis.
r.post("/automoveis", soAgente, async (req, res) => {
  const { erro, dados } = ler(req.body, await donos());

  if (erro || !dados) {
    return res.status(400).json({ erro });
  }

  const id = await Automoveis.create(dados);

  res.status(201).json({ id });
});

r.put("/automoveis/:id", soAgente, async (req, res) => {
  const id = String(req.params.id);
  const { erro, dados } = ler(req.body, await donos());

  if (erro || !dados) {
    return res.status(400).json({ erro });
  }

  if (!(await Automoveis.get(id))) {
    return res.status(404).json({ erro: "Automóvel não encontrado" });
  }

  await Automoveis.update(id, dados);
  res.json({ ok: true });
});

// Não permite excluir automóveis que já aparecem em pedidos de aluguel.
r.delete("/automoveis/:id", soAgente, async (req, res) => {
  const id = String(req.params.id);

  if (!(await Automoveis.get(id))) {
    return res.status(404).json({ erro: "Automóvel não encontrado" });
  }

  if ((await Pedidos.list({ automovelId: id })).length > 0) {
    return res.status(409).json({
      erro: "Não é possível excluir: há pedidos de aluguel para este automóvel",
    });
  }

  await Automoveis.remove(id);
  res.json({ ok: true });
});

export default r;
