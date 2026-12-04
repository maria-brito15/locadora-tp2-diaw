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
import { exigirLogin } from "../middleware";
import {
  apenasDigitos,
  emailTemFormatoValido,
  textoSemEspacos,
} from "../validacao";

const roteador = Router();

function validarDadosDoCliente(corpoDaRequisicao: any): {
  mensagemDeErro?: string;
  dadosValidados?: Omit<Cliente, "_id">;
} {
  const camposObrigatorios = ["nome", "cpf", "rg", "endereco", "profissao"];

  for (const nomeDoCampo of camposObrigatorios) {
    if (!textoSemEspacos(corpoDaRequisicao[nomeDoCampo])) {
      return { mensagemDeErro: `Campo "${nomeDoCampo}" é obrigatório` };
    }
  }

  if (apenasDigitos(textoSemEspacos(corpoDaRequisicao.cpf)).length !== 11) {
    return { mensagemDeErro: "CPF deve ter 11 dígitos" };
  }

  // no máximo 3 vínculos empregatícios
  const empregosInformados = Array.isArray(corpoDaRequisicao.empregos)
    ? corpoDaRequisicao.empregos
    : [];
  const empregosPreenchidos = empregosInformados
    .map((empregoInformado: any) => ({
      entidade: textoSemEspacos(empregoInformado?.entidade),
      rendimento: Number(empregoInformado?.rendimento || 0),
    }))
    .filter(
      (emprego: { entidade: string }) => emprego.entidade !== "",
    );

  if (empregosPreenchidos.length > 3) {
    return {
      mensagemDeErro: "Um cliente pode ter no máximo 3 vínculos empregatícios",
    };
  }

  for (const emprego of empregosPreenchidos) {
    if (isNaN(emprego.rendimento) || emprego.rendimento < 0) {
      return { mensagemDeErro: "Rendimento inválido" };
    }
  }

  return {
    dadosValidados: {
      nome: textoSemEspacos(corpoDaRequisicao.nome),
      cpf: textoSemEspacos(corpoDaRequisicao.cpf),
      rg: textoSemEspacos(corpoDaRequisicao.rg),
      endereco: textoSemEspacos(corpoDaRequisicao.endereco),
      profissao: textoSemEspacos(corpoDaRequisicao.profissao),
      empregos: empregosPreenchidos,
    },
  };
}

// compara só os números do cpf
async function cpfDisponivel(cpf: string, idDoClienteIgnorado?: string) {
  const cpfApenasComDigitos = apenasDigitos(cpf);
  const todosOsClientes = await Clientes.list();

  return !todosOsClientes.some(
    (cliente) =>
      cliente._id !== idDoClienteIgnorado &&
      apenasDigitos(cliente.cpf) === cpfApenasComDigitos,
  );
}

const usuarioLogadoEhODonoDoCadastro = (
  requisicao: Request,
  idDoCliente: string,
) =>
  requisicao.session.user?.perfil === "cliente" &&
  requisicao.session.user.refId === idDoCliente;

roteador.post("/registro", async (requisicao, resposta) => {
  const { mensagemDeErro, dadosValidados } = validarDadosDoCliente(
    requisicao.body,
  );

  if (mensagemDeErro || !dadosValidados) {
    return resposta.status(400).json({ erro: mensagemDeErro });
  }

  const emailInformado = textoSemEspacos(requisicao.body.email).toLowerCase();
  const senhaInformada =
    typeof requisicao.body.senha === "string" ? requisicao.body.senha : "";

  if (!emailTemFormatoValido(emailInformado)) {
    return resposta.status(400).json({ erro: "E-mail inválido" });
  }

  if (senhaInformada.length < 6) {
    return resposta
      .status(400)
      .json({ erro: "Senha deve ter ao menos 6 caracteres" });
  }

  if (!(await emailLivre(emailInformado))) {
    return resposta.status(400).json({ erro: "E-mail já cadastrado" });
  }

  if (!(await cpfDisponivel(dadosValidados.cpf))) {
    return resposta.status(400).json({ erro: "CPF já cadastrado" });
  }

  const idDoNovoCliente = await Clientes.create(dadosValidados);

  await criarUsuario(
    emailInformado,
    senhaInformada,
    "cliente",
    idDoNovoCliente,
  );

  resposta.status(201).json({ id: idDoNovoCliente });
});

roteador.get("/clientes", exigirLogin, async (requisicao, resposta) => {
  const usuarioLogado = requisicao.session.user!;

  if (usuarioLogado.perfil === "agente") {
    return resposta.json(await Clientes.list());
  }

  const clienteLogado = await Clientes.get(usuarioLogado.refId);

  resposta.json(clienteLogado ? [clienteLogado] : []);
});

roteador.get("/clientes/:id", exigirLogin, async (requisicao, resposta) => {
  const idDoCliente = String(requisicao.params.id);
  const clienteEncontrado = await Clientes.get(idDoCliente);

  if (
    !clienteEncontrado ||
    !usuarioLogadoEhODonoDoCadastro(requisicao, idDoCliente)
  ) {
    return resposta.status(403).json({ erro: "Acesso negado" });
  }

  resposta.json(clienteEncontrado);
});

roteador.put("/clientes/:id", exigirLogin, async (requisicao, resposta) => {
  const idDoCliente = String(requisicao.params.id);

  if (!usuarioLogadoEhODonoDoCadastro(requisicao, idDoCliente)) {
    return resposta.status(403).json({ erro: "Acesso negado" });
  }

  const { mensagemDeErro, dadosValidados } = validarDadosDoCliente(
    requisicao.body,
  );

  if (mensagemDeErro || !dadosValidados) {
    return resposta.status(400).json({ erro: mensagemDeErro });
  }

  if (!(await cpfDisponivel(dadosValidados.cpf, idDoCliente))) {
    return resposta.status(400).json({ erro: "CPF já cadastrado" });
  }

  await Clientes.update(idDoCliente, dadosValidados);
  requisicao.session.user!.nome = dadosValidados.nome;
  resposta.json({ ok: true });
});

roteador.delete("/clientes/:id", exigirLogin, async (requisicao, resposta) => {
  const idDoCliente = String(requisicao.params.id);

  if (!usuarioLogadoEhODonoDoCadastro(requisicao, idDoCliente)) {
    return resposta.status(403).json({ erro: "Acesso negado" });
  }

  if ((await Automoveis.list({ proprietarioId: idDoCliente })).length > 0) {
    return resposta.status(409).json({
      erro: "Não é possível excluir: o cliente é proprietário de automóveis",
    });
  }

  // apaga pedidos e registros ligados antes do cliente
  const pedidosDoCliente = await Pedidos.list({ clienteId: idDoCliente });

  for (const pedido of pedidosDoCliente) {
    const avaliacoesDoPedido = await Avaliacoes.list({ pedidoId: pedido._id });
    const contratosDoPedido = await Contratos.list({ pedidoId: pedido._id });

    for (const avaliacao of avaliacoesDoPedido) {
      await Avaliacoes.remove(avaliacao._id);
    }

    for (const contrato of contratosDoPedido) {
      await Contratos.remove(contrato._id);
    }

    await Pedidos.remove(pedido._id);
  }

  await Clientes.remove(idDoCliente);
  await removerUsuarioDe(idDoCliente);
  requisicao.session.destroy(() => resposta.json({ ok: true }));
});

export default roteador;
