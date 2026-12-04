// toda chamada passa por aqui; resposta com erro vira exception
async function requisicaoParaApi<TipoDaResposta>(
  metodoHttp: string,
  caminhoDaRota: string,
  corpoDaRequisicao?: unknown,
): Promise<TipoDaResposta> {
  const respostaHttp = await fetch(`/api${caminhoDaRota}`, {
    method: metodoHttp,
    headers: { "Content-Type": "application/json" },
    body:
      corpoDaRequisicao === undefined
        ? undefined
        : JSON.stringify(corpoDaRequisicao),
  });

  const dadosDaResposta = await respostaHttp.json().catch(() => null);

  if (!respostaHttp.ok) {
    throw new Error(dadosDaResposta?.erro ?? `Erro ${respostaHttp.status}`);
  }

  return dadosDaResposta as TipoDaResposta;
}

export const api = {
  get: <TipoDaResposta>(caminhoDaRota: string) =>
    requisicaoParaApi<TipoDaResposta>("GET", caminhoDaRota),
  post: <TipoDaResposta>(caminhoDaRota: string, corpoDaRequisicao?: unknown) =>
    requisicaoParaApi<TipoDaResposta>(
      "POST",
      caminhoDaRota,
      corpoDaRequisicao ?? {},
    ),
  put: <TipoDaResposta>(caminhoDaRota: string, corpoDaRequisicao: unknown) =>
    requisicaoParaApi<TipoDaResposta>("PUT", caminhoDaRota, corpoDaRequisicao),
  del: <TipoDaResposta>(caminhoDaRota: string) =>
    requisicaoParaApi<TipoDaResposta>("DELETE", caminhoDaRota),
};

export const extrairMensagemDeErro = (erroCapturado: unknown) =>
  erroCapturado instanceof Error ? erroCapturado.message : "Erro inesperado";
