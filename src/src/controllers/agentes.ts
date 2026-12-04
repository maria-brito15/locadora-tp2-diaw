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
import { exigirAgente, exigirLogin } from "../middleware";
import { emailTemFormatoValido, textoSemEspacos } from "../validacao";

const roteador = Router();

// todas as rotas exigem login de agente
roteador.use("/agentes", exigirLogin, exigirAgente);

function validarDadosDoAgente(corpoDaRequisicao: any): {
  mensagemDeErro?: string;
  dadosValidados?: Omit<Agente, "_id">;
} {
  const camposObrigatorios = ["nome", "cnpj", "endereco"];

  for (const nomeDoCampo of camposObrigatorios) {
    if (!textoSemEspacos(corpoDaRequisicao[nomeDoCampo])) {
      return { mensagemDeErro: `Campo "${nomeDoCampo}" é obrigatório` };
    }
  }

  if (
    corpoDaRequisicao.tipo !== "empresa" &&
    corpoDaRequisicao.tipo !== "banco"
  ) {
    return { mensagemDeErro: "Tipo deve ser empresa ou banco" };
  }

  return {
    dadosValidados: {
      nome: textoSemEspacos(corpoDaRequisicao.nome),
      cnpj: textoSemEspacos(corpoDaRequisicao.cnpj),
      endereco: textoSemEspacos(corpoDaRequisicao.endereco),
      tipo: corpoDaRequisicao.tipo,
    },
  };
}

roteador.get("/agentes", async (_requisicao, resposta) => {
  resposta.json(await Agentes.list());
});

roteador.get("/agentes/:id", async (requisicao, resposta) => {
  const agenteEncontrado = await Agentes.get(String(requisicao.params.id));

  if (!agenteEncontrado) {
    return resposta.status(404).json({ erro: "Agente não encontrado" });
  }

  resposta.json(agenteEncontrado);
});

roteador.post("/agentes", async (requisicao, resposta) => {
  const { mensagemDeErro, dadosValidados } = validarDadosDoAgente(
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

  const idDoNovoAgente = await Agentes.create(dadosValidados);

  await criarUsuario(emailInformado, senhaInformada, "agente", idDoNovoAgente);

  resposta.status(201).json({ id: idDoNovoAgente });
});

roteador.put("/agentes/:id", async (requisicao, resposta) => {
  const { mensagemDeErro, dadosValidados } = validarDadosDoAgente(
    requisicao.body,
  );

  if (mensagemDeErro || !dadosValidados) {
    return resposta.status(400).json({ erro: mensagemDeErro });
  }

  const idDoAgente = String(requisicao.params.id);
  const agenteAtual = await Agentes.get(idDoAgente);

  if (!agenteAtual) {
    return resposta.status(404).json({ erro: "Agente não encontrado" });
  }

  // banco com contratos não pode virar empresa
  if (
    agenteAtual.tipo === "banco" &&
    dadosValidados.tipo !== "banco" &&
    (await Contratos.list({ bancoId: idDoAgente })).length > 0
  ) {
    return resposta.status(409).json({
      erro: "Este banco possui contratos de crédito e não pode mudar de tipo",
    });
  }

  await Agentes.update(idDoAgente, dadosValidados);
  resposta.json({ ok: true });
});

roteador.delete("/agentes/:id", async (requisicao, resposta) => {
  const idDoAgente = String(requisicao.params.id);

  if (idDoAgente === requisicao.session.user!.refId) {
    return resposta
      .status(400)
      .json({ erro: "Você não pode excluir a si mesmo" });
  }

  if (!(await Agentes.get(idDoAgente))) {
    return resposta.status(404).json({ erro: "Agente não encontrado" });
  }

  // só exclui se não houver vínculos
  const [
    automoveisDoAgente,
    avaliacoesDoAgente,
    contratosDoAgente,
    pedidosDoAgente,
  ] = await Promise.all([
    Automoveis.list({ proprietarioId: idDoAgente }),
    Avaliacoes.list({ agenteId: idDoAgente }),
    Contratos.list({ bancoId: idDoAgente }),
    Pedidos.list({ agenteId: idDoAgente }),
  ]);

  if (
    automoveisDoAgente.length > 0 ||
    avaliacoesDoAgente.length > 0 ||
    contratosDoAgente.length > 0 ||
    pedidosDoAgente.length > 0
  ) {
    return resposta.status(409).json({
      erro: "Não é possível excluir: o agente possui automóveis, avaliações ou contratos vinculados",
    });
  }

  await Agentes.remove(idDoAgente);
  await removerUsuarioDe(idDoAgente);
  resposta.json({ ok: true });
});

export default roteador;
