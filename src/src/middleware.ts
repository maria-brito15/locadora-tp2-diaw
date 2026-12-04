import { ErrorRequestHandler, RequestHandler } from "express";
import { Perfil, TipoAgente } from "./models";

declare module "express-session" {
  interface SessionData {
    user?: {
      id: string;
      perfil: Perfil;
      refId: string;
      nome: string;
      tipoAgente?: TipoAgente;
    };
  }
}

// bloqueia a rota se não houver sessão
export const exigirLogin: RequestHandler = (requisicao, resposta, proximo) => {
  if (requisicao.session.user) return proximo();
  resposta.status(401).json({ erro: "Faça login para continuar" });
};

// libera a rota só para agentes
export const exigirAgente: RequestHandler = (requisicao, resposta, proximo) => {
  if (requisicao.session.user?.perfil === "agente") return proximo();
  resposta.status(403).json({ erro: "Acesso negado: apenas agentes" });
};

// libera a rota só para clientes
export const exigirCliente: RequestHandler = (
  requisicao,
  resposta,
  proximo,
) => {
  if (requisicao.session.user?.perfil === "cliente") return proximo();
  resposta.status(403).json({ erro: "Acesso negado: apenas clientes" });
};

// responde erros que as rotas não trataram
export const tratarErroGeral: ErrorRequestHandler = (
  erroOcorrido,
  _requisicao,
  resposta,
  _proximo,
) => {
  console.error(erroOcorrido);
  resposta.status(500).json({ erro: "Erro interno do servidor" });
};
