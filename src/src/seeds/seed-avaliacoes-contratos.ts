import { Agentes, Avaliacoes, Contratos, Pedidos } from "../models";
import { executarSeed } from "./utils";

const observacaoPorStatusDoPedido: Record<string, string> = {
  Aprovado:
    "Documentação conferida e capacidade de pagamento compatível com a solicitação.",
  Reprovado:
    "Solicitação não atende aos critérios internos de análise de crédito.",
  "Contrato em execução":
    "Crédito aprovado. Contrato formalizado e em acompanhamento.",
};

executarSeed("Avaliações e contratos", async () => {
  const [todosOsPedidos, todosOsAgentes] = await Promise.all([
    Pedidos.list(),
    Agentes.list(),
  ]);
  const bancos = todosOsAgentes.filter((agente) => agente.tipo === "banco");
  const empresas = todosOsAgentes.filter((agente) => agente.tipo === "empresa");

  if (!todosOsPedidos.length || !bancos.length || !empresas.length)
    throw new Error(
      "Execute os seeds de agentes e pedidos antes deste arquivo.",
    );

  let quantidadeDeAvaliacoesCriadas = 0;
  let quantidadeDeContratosCriados = 0;
  let proximoIndiceDeBanco = 0;
  let proximoIndiceDeEmpresa = 0;

  for (const pedido of todosOsPedidos) {
    if (pedido.status === "Em análise" || pedido.status === "Cancelado")
      continue;

    const bancoDoPedido = bancos[proximoIndiceDeBanco++ % bancos.length];
    // reprovado é avaliado por empresa, o resto por banco
    const agenteAvaliador =
      pedido.status === "Reprovado"
        ? empresas[proximoIndiceDeEmpresa++ % empresas.length]
        : bancoDoPedido;
    const avaliacoesExistentes = await Avaliacoes.list({
      pedidoId: pedido._id,
    });

    if (!avaliacoesExistentes.length) {
      await Avaliacoes.create({
        pedidoId: pedido._id,
        agenteId: agenteAvaliador._id,
        data: pedido.criadoEm,
        parecer: pedido.status === "Reprovado" ? "reprovado" : "aprovado",
        observacao:
          observacaoPorStatusDoPedido[pedido.status] ?? "Pedido avaliado.",
      });
      quantidadeDeAvaliacoesCriadas++;
    }

    if (
      pedido.status === "Aprovado" ||
      pedido.status === "Contrato em execução"
    ) {
      const contratosExistentesDoPedido = await Contratos.list({
        pedidoId: pedido._id,
      });

      if (!contratosExistentesDoPedido.length) {
        const valorDoContrato =
          18000 + (quantidadeDeContratosCriados % 8) * 7500;
        const prazoDoContratoEmMeses = [12, 18, 24, 36, 48][
          quantidadeDeContratosCriados % 5
        ];

        await Contratos.create({
          pedidoId: pedido._id,
          bancoId: bancoDoPedido._id,
          valor: valorDoContrato,
          prazo: prazoDoContratoEmMeses,
          situacao:
            pedido.status === "Contrato em execução"
              ? "Em execução"
              : "Concedido",
        });
        quantidadeDeContratosCriados++;
      }
    }
  }
  console.log(
    `${quantidadeDeAvaliacoesCriadas} avaliações e ${quantidadeDeContratosCriados} contratos adicionados.`,
  );
});
