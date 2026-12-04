import { Request, Router } from "express";
import {
  Automoveis,
  Avaliacoes,
  Cliente,
  Clientes,
  Contratos,
  Pedidos,
  criarUsuario,
  emailLivre,
  removerUsuarioDe,
} from "../models";
import { logado } from "../middleware";
import { emailValido, soDigitos, texto } from "../validacao";

const r = Router();

// Valida os dados usados tanto no cadastro quanto na edição do cliente.
function ler(b: any): { erro?: string; dados?: Omit<Cliente, "_id"> } {
  const camposObrigatorios = ["nome", "cpf", "rg", "endereco", "profissao"];

  for (const campo of camposObrigatorios) {
    if (!texto(b[campo])) {
      return { erro: `Campo "${campo}" é obrigatório` };
    }
  }

  if (soDigitos(texto(b.cpf)).length !== 11) {
    return { erro: "CPF deve ter 11 dígitos" };
  }

  // O formulário permite até três vínculos empregatícios.
  const lista = Array.isArray(b.empregos) ? b.empregos : [];
  const empregos = lista
    .map((item: any) => ({
      entidade: texto(item?.entidade),
      rendimento: Number(item?.rendimento || 0),
    }))
    .filter((emprego: { entidade: string }) => emprego.entidade !== "");

  if (empregos.length > 3) {
    return {
      erro: "Um cliente pode ter no máximo 3 vínculos empregatícios",
    };
  }

  for (const emprego of empregos) {
    if (isNaN(emprego.rendimento) || emprego.rendimento < 0) {
      return { erro: "Rendimento inválido" };
    }
  }

  return {
    dados: {
      nome: texto(b.nome),
      cpf: texto(b.cpf),
      rg: texto(b.rg),
      endereco: texto(b.endereco),
      profissao: texto(b.profissao),
      empregos,
    },
  };
}

// CPF é comparado somente com números para aceitar formatos com pontuação.
async function cpfLivre(cpf: string, exceto?: string) {
  const alvo = soDigitos(cpf);
  const clientes = await Clientes.list();

  return !clientes.some(
    (cliente) =>
      cliente._id !== exceto && soDigitos(cliente.cpf) === alvo,
  );
}

// Confere se o cliente da sessão é o dono do cadastro solicitado.
const dono = (req: Request, id: string) =>
  req.session.user?.perfil === "cliente" && req.session.user.refId === id;

// Cadastro público de clientes. A conta é criada junto com o cadastro.
r.post("/registro", async (req, res) => {
  const { erro, dados } = ler(req.body);

  if (erro || !dados) {
    return res.status(400).json({ erro });
  }

  const email = texto(req.body.email).toLowerCase();
  const senha =
    typeof req.body.senha === "string" ? req.body.senha : "";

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

  if (!(await cpfLivre(dados.cpf))) {
    return res.status(400).json({ erro: "CPF já cadastrado" });
  }

  const id = await Clientes.create(dados);

  await criarUsuario(email, senha, "cliente", id);

  res.status(201).json({ id });
});

// Agentes consultam todos os clientes; clientes consultam apenas o próprio cadastro.
r.get("/clientes", logado, async (req, res) => {
  const usuario = req.session.user!;

  if (usuario.perfil === "agente") {
    return res.json(await Clientes.list());
  }

  const cliente = await Clientes.get(usuario.refId);

  res.json(cliente ? [cliente] : []);
});

// Busca um cadastro, permitindo o acesso somente ao próprio cliente.
r.get("/clientes/:id", logado, async (req, res) => {
  const id = String(req.params.id);
  const cliente = await Clientes.get(id);

  if (!cliente || !dono(req, id)) {
    return res.status(403).json({ erro: "Acesso negado" });
  }

  res.json(cliente);
});

// Atualiza os dados do cliente e o nome exibido na sessão atual.
r.put("/clientes/:id", logado, async (req, res) => {
  const id = String(req.params.id);

  if (!dono(req, id)) {
    return res.status(403).json({ erro: "Acesso negado" });
  }

  const { erro, dados } = ler(req.body);

  if (erro || !dados) {
    return res.status(400).json({ erro });
  }

  if (!(await cpfLivre(dados.cpf, id))) {
    return res.status(400).json({ erro: "CPF já cadastrado" });
  }

  await Clientes.update(id, dados);
  req.session.user!.nome = dados.nome;
  res.json({ ok: true });
});

// Ao excluir a conta, também remove os pedidos e os registros ligados a eles.
r.delete("/clientes/:id", logado, async (req, res) => {
  const id = String(req.params.id);

  if (!dono(req, id)) {
    return res.status(403).json({ erro: "Acesso negado" });
  }

  if ((await Automoveis.list({ proprietarioId: id })).length > 0) {
    return res.status(409).json({
      erro: "Não é possível excluir: o cliente é proprietário de automóveis",
    });
  }

  const pedidos = await Pedidos.list({ clienteId: id });

  for (const pedido of pedidos) {
    const avaliacoes = await Avaliacoes.list({ pedidoId: pedido._id });
    const contratos = await Contratos.list({ pedidoId: pedido._id });

    for (const avaliacao of avaliacoes) {
      await Avaliacoes.remove(avaliacao._id);
    }

    for (const contrato of contratos) {
      await Contratos.remove(contrato._id);
    }

    await Pedidos.remove(pedido._id);
  }

  await Clientes.remove(id);
  await removerUsuarioDe(id);
  req.session.destroy(() => res.json({ ok: true }));
});

export default r;
