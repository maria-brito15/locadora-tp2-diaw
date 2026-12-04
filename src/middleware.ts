import { ErrorRequestHandler, RequestHandler } from "express";
import { Perfil, TipoAgente } from "./models";

// Acrescenta os dados do usuário autenticado ao tipo de sessão do Express.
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

// Impede o acesso a uma rota quando não existe uma sessão autenticada.
export const logado: RequestHandler = (req, res, next) => {
  if (req.session.user) return next();
  res.status(401).json({ erro: "Faça login para continuar" });
};

// Permite a rota somente para usuários do tipo agente.
export const soAgente: RequestHandler = (req, res, next) => {
  if (req.session.user?.perfil === "agente") return next();
  res.status(403).json({ erro: "Acesso negado: apenas agentes" });
};

// Permite a rota somente para usuários do tipo cliente.
export const soCliente: RequestHandler = (req, res, next) => {
  if (req.session.user?.perfil === "cliente") return next();
  res.status(403).json({ erro: "Acesso negado: apenas clientes" });
};

// Trata erros que não foram resolvidos diretamente pelas rotas.
export const erroGeral: ErrorRequestHandler = (erro, _req, res, _next) => {
  console.error(erro);
  res.status(500).json({ erro: "Erro interno do servidor" });
};
