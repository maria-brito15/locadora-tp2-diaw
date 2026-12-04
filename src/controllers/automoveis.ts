import { Router } from "express";
import { Agentes, Automovel, Automoveis, Clientes, Pedidos } from "../models";
import { exigirAgente, exigirLogin } from "../middleware";
import { textoSemEspacos } from "../validacao";

const roteador = Router();

roteador.use("/automoveis", exigirLogin);

// opções do campo proprietário, no formato tipo:id
async function listarOpcoesDeProprietarios() {
  const [todosOsClientes, todosOsAgentes] = await Promise.all([
    Clientes.list(),
    Agentes.list(),
  ]);

  const opcoesDeClientes = todosOsClientes.map((cliente) => ({
    v: `cliente:${cliente._id}`,
    t: `Cliente — ${cliente.nome}`,
  }));

  const opcoesDeAgentes = todosOsAgentes.map((agente) => ({
    v: `${agente.tipo}:${agente._id}`,
    t: `${agente.tipo === "banco" ? "Banco" : "Empresa"} — ${agente.nome}`,
  }));

  return [...opcoesDeClientes, ...opcoesDeAgentes];
}

function validarDadosDoAutomovel(
  corpoDaRequisicao: any,
  opcoesDeProprietarios: { v: string }[],
): { mensagemDeErro?: string; dadosValidados?: Omit<Automovel, "_id"> } {
  const camposObrigatorios = [
    "marca",
    "modelo",
    "ano",
    "placa",
    "matricula",
    "proprietario",
  ];

  for (const nomeDoCampo of camposObrigatorios) {
    const valorDoCampo =
      typeof corpoDaRequisicao[nomeDoCampo] === "number"
        ? String(corpoDaRequisicao[nomeDoCampo])
        : corpoDaRequisicao[nomeDoCampo];

    if (!textoSemEspacos(valorDoCampo)) {
      return { mensagemDeErro: `Campo "${nomeDoCampo}" é obrigatório` };
    }
  }

  const anoDoAutomovel = Number(corpoDaRequisicao.ano);

  if (
    !Number.isInteger(anoDoAutomovel) ||
    anoDoAutomovel < 1900 ||
    anoDoAutomovel > 2100
  ) {
    return { mensagemDeErro: "Ano inválido" };
  }

  const proprietarioInformado = textoSemEspacos(corpoDaRequisicao.proprietario);
  const proprietarioExiste = opcoesDeProprietarios.some(
    (opcao) => opcao.v === proprietarioInformado,
  );

  if (!proprietarioExiste) {
    return { mensagemDeErro: "Proprietário inválido (cliente, empresa ou banco)" };
  }

  const [tipoDoProprietario, idDoProprietario] =
    proprietarioInformado.split(":");

  return {
    dadosValidados: {
      marca: textoSemEspacos(corpoDaRequisicao.marca),
      modelo: textoSemEspacos(corpoDaRequisicao.modelo),
      ano: anoDoAutomovel,
      placa: textoSemEspacos(corpoDaRequisicao.placa).toUpperCase(),
      matricula: textoSemEspacos(corpoDaRequisicao.matricula),
      proprietarioTipo:
        tipoDoProprietario as Automovel["proprietarioTipo"],
      proprietarioId: idDoProprietario,
    },
  };
}

roteador.get("/automoveis", async (_requisicao, resposta) => {
  const opcoesDeProprietarios = await listarOpcoesDeProprietarios();
  const todosOsAutomoveis = await Automoveis.list();

  const automoveisComNomeDoProprietario = todosOsAutomoveis.map(
    (automovel) => {
      const chaveDoProprietario = `${automovel.proprietarioTipo}:${automovel.proprietarioId}`;
      const opcaoDoProprietario = opcoesDeProprietarios.find(
        (opcao) => opcao.v === chaveDoProprietario,
      );

      return {
        ...automovel,
        proprietarioNome: opcaoDoProprietario?.t ?? "—",
      };
    },
  );

  resposta.json(automoveisComNomeDoProprietario);
});

roteador.get(
  "/automoveis/donos",
  exigirAgente,
  async (_requisicao, resposta) => {
    resposta.json(await listarOpcoesDeProprietarios());
  },
);

roteador.get(
  "/automoveis/:id",
  exigirAgente,
  async (requisicao, resposta) => {
    const automovelEncontrado = await Automoveis.get(
      String(requisicao.params.id),
    );

    if (!automovelEncontrado) {
      return resposta.status(404).json({ erro: "Automóvel não encontrado" });
    }

    resposta.json({
      ...automovelEncontrado,
      proprietario: `${automovelEncontrado.proprietarioTipo}:${automovelEncontrado.proprietarioId}`,
    });
  },
);

roteador.post("/automoveis", exigirAgente, async (requisicao, resposta) => {
  const { mensagemDeErro, dadosValidados } = validarDadosDoAutomovel(
    requisicao.body,
    await listarOpcoesDeProprietarios(),
  );

  if (mensagemDeErro || !dadosValidados) {
    return resposta.status(400).json({ erro: mensagemDeErro });
  }

  const idDoNovoAutomovel = await Automoveis.create(dadosValidados);

  resposta.status(201).json({ id: idDoNovoAutomovel });
});

roteador.put("/automoveis/:id", exigirAgente, async (requisicao, resposta) => {
  const idDoAutomovel = String(requisicao.params.id);
  const { mensagemDeErro, dadosValidados } = validarDadosDoAutomovel(
    requisicao.body,
    await listarOpcoesDeProprietarios(),
  );

  if (mensagemDeErro || !dadosValidados) {
    return resposta.status(400).json({ erro: mensagemDeErro });
  }

  if (!(await Automoveis.get(idDoAutomovel))) {
    return resposta.status(404).json({ erro: "Automóvel não encontrado" });
  }

  await Automoveis.update(idDoAutomovel, dadosValidados);
  resposta.json({ ok: true });
});

roteador.delete(
  "/automoveis/:id",
  exigirAgente,
  async (requisicao, resposta) => {
    const idDoAutomovel = String(requisicao.params.id);

    if (!(await Automoveis.get(idDoAutomovel))) {
      return resposta.status(404).json({ erro: "Automóvel não encontrado" });
    }

    // não exclui automóvel que tem pedidos
    if ((await Pedidos.list({ automovelId: idDoAutomovel })).length > 0) {
      return resposta.status(409).json({
        erro: "Não é possível excluir: há pedidos de aluguel para este automóvel",
      });
    }

    await Automoveis.remove(idDoAutomovel);
    resposta.json({ ok: true });
  },
);

export default roteador;
