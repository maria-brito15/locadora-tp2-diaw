import { Router } from "express";
import {
  Agente,
  Agentes,
  Automoveis,
  Avaliacoes,
  Contratos,
  Pedidos,
  criarUsuario,
  emailLivre,
  removerUsuarioDe,
} from "../models";
import { logado, soAgente } from "../middleware";
import { emailValido, texto } from "../validacao";

const r = Router();

// Todas as rotas de agentes exigem login e uma conta do tipo agente.
r.use("/agentes", logado, soAgente);

// Confere os campos comuns do cadastro e da edição de um agente.
function ler(b: any): { erro?: string; dados?: Omit<Agente, "_id"> } {
  const camposObrigatorios = ["nome", "cnpj", "endereco"];

  for (const campo of camposObrigatorios) {
    if (!texto(b[campo])) {
      return { erro: `Campo "${campo}" é obrigatório` };
    }
  }

  if (b.tipo !== "empresa" && b.tipo !== "banco") {
    return { erro: "Tipo deve ser empresa ou banco" };
  }

  return {
    dados: {
      nome: texto(b.nome),
      cnpj: texto(b.cnpj),
      endereco: texto(b.endereco),
      tipo: b.tipo,
    },
  };
}

// Lista todos os agentes cadastrados.
r.get("/agentes", async (_req, res) => {
  res.json(await Agentes.list());
});

// Busca um agente pelo identificador.
r.get("/agentes/:id", async (req, res) => {
  const agente = await Agentes.get(String(req.params.id));

  if (!agente) {
    return res.status(404).json({ erro: "Agente não encontrado" });
  }

  res.json(agente);
});

// Cadastra o agente e cria sua conta de acesso.
r.post("/agentes", async (req, res) => {
  const { erro, dados } = ler(req.body);

  if (erro || !dados) {
    return res.status(400).json({ erro });
  }

  const email = texto(req.body.email).toLowerCase();
  const senha = typeof req.body.senha === "string" ? req.body.senha : "";

  if (!emailValido(email)) {
    return res.status(400).json({ erro: "E-mail inválido" });
  }

  if (senha.length < 6) {
    return res
      .status(400)
      .json({ erro: "Senha deve ter ao menos 6 caracteres" });
  }

  if (!(await emailLivre(email))) {
    return res.status(400).json({ erro: "E-mail já cadastrado" });
  }

  const id = await Agentes.create(dados);

  await criarUsuario(email, senha, "agente", id);

  res.status(201).json({ id });
});

// Atualiza os dados cadastrais, sem alterar o e-mail e a senha de acesso.
r.put("/agentes/:id", async (req, res) => {
  const { erro, dados } = ler(req.body);

  if (erro || !dados) {
    return res.status(400).json({ erro });
  }

  const id = String(req.params.id);
  const agente = await Agentes.get(id);

  if (!agente) {
    return res.status(404).json({ erro: "Agente não encontrado" });
  }

  // Um banco que já concedeu crédito não pode virar uma empresa.
  if (
    agente.tipo === "banco" &&
    dados.tipo !== "banco" &&
    (await Contratos.list({ bancoId: id })).length > 0
  ) {
    return res.status(409).json({
      erro: "Este banco possui contratos de crédito e não pode mudar de tipo",
    });
  }

  await Agentes.update(id, dados);
  res.json({ ok: true });
});

// Exclui um agente somente quando ele não possui registros relacionados.
r.delete("/agentes/:id", async (req, res) => {
  const id = String(req.params.id);

  if (id === req.session.user!.refId) {
    return res.status(400).json({ erro: "Você não pode excluir a si mesmo" });
  }

  if (!(await Agentes.get(id))) {
    return res.status(404).json({ erro: "Agente não encontrado" });
  }

  const [carros, avaliacoes, contratos, pedidos] = await Promise.all([
    Automoveis.list({ proprietarioId: id }),
    Avaliacoes.list({ agenteId: id }),
    Contratos.list({ bancoId: id }),
    Pedidos.list({ agenteId: id }),
  ]);

  if (
    carros.length > 0 ||
    avaliacoes.length > 0 ||
    contratos.length > 0 ||
    pedidos.length > 0
  ) {
    return res.status(409).json({
      erro: "Não é possível excluir: o agente possui automóveis, avaliações ou contratos vinculados",
    });
  }

  await Agentes.remove(id);
  await removerUsuarioDe(id);
  res.json({ ok: true });
});

export default r;
