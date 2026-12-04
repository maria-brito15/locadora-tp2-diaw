import bcrypt from "bcryptjs";
import { criarColecao } from "./mongo";

export type Perfil = "cliente" | "agente";
export type TipoAgente = "empresa" | "banco";
export type Status =
  | "Em análise"
  | "Aprovado"
  | "Reprovado"
  | "Cancelado"
  | "Contrato em execução";

export interface Usuario {
  _id: string;
  email: string;
  senha: string;
  perfil: Perfil;
  refId: string;
}

export interface Emprego {
  entidade: string;
  rendimento: number;
}

export interface Cliente {
  _id: string;
  nome: string;
  cpf: string;
  rg: string;
  endereco: string;
  profissao: string;
  empregos: Emprego[];
}

export interface Agente {
  _id: string;
  nome: string;
  cnpj: string;
  endereco: string;
  tipo: TipoAgente;
}

export interface Automovel {
  _id: string;
  marca: string;
  modelo: string;
  ano: number;
  placa: string;
  matricula: string;
  proprietarioTipo: "cliente" | "empresa" | "banco";
  proprietarioId: string;
}

export interface Pedido {
  _id: string;
  clienteId: string;
  automovelId: string;
  inicio: string;
  fim: string;
  criadoEm: string;
  status: Status;
  agenteId?: string;
}

export interface Avaliacao {
  _id: string;
  pedidoId: string;
  agenteId: string;
  data: string;
  parecer: "aprovado" | "reprovado";
  observacao: string;
}

export interface Contrato {
  _id: string;
  pedidoId: string;
  bancoId: string;
  valor: number;
  prazo: number;
  situacao: string;
}

// uma constante por coleção do banco
export const Usuarios = criarColecao<Usuario>("usuarios");
export const Clientes = criarColecao<Cliente>("clientes");
export const Agentes = criarColecao<Agente>("agentes");
export const Automoveis = criarColecao<Automovel>("automoveis");
export const Pedidos = criarColecao<Pedido>("pedidos");
export const Avaliacoes = criarColecao<Avaliacao>("avaliacoes");
export const Contratos = criarColecao<Contrato>("contratos");

export async function emailLivre(email: string) {
  const usuariosComEsseEmail = await Usuarios.list({ email });

  return usuariosComEsseEmail.length === 0;
}

// a senha é salva como hash
export async function criarUsuario(
  email: string,
  senhaEmTextoPuro: string,
  perfil: Perfil,
  refId: string,
) {
  return Usuarios.create({
    email: email.toLowerCase().trim(),
    senha: bcrypt.hashSync(senhaEmTextoPuro, 10),
    perfil,
    refId,
  });
}

export async function removerUsuarioDe(refId: string) {
  const usuariosVinculados = await Usuarios.list({ refId });

  for (const usuarioVinculado of usuariosVinculados) {
    await Usuarios.remove(usuarioVinculado._id);
  }
}
