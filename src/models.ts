import bcrypt from "bcryptjs";
import { col } from "./mongo";

// Tipos usados para representar os dados salvos no MongoDB.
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

// Cada constante representa uma coleção do banco de dados.
export const Usuarios = col<Usuario>("usuarios");
export const Clientes = col<Cliente>("clientes");
export const Agentes = col<Agente>("agentes");
export const Automoveis = col<Automovel>("automoveis");
export const Pedidos = col<Pedido>("pedidos");
export const Avaliacoes = col<Avaliacao>("avaliacoes");
export const Contratos = col<Contrato>("contratos");

// Verifica se o e-mail já está sendo usado por outra conta.
export async function emailLivre(email: string) {
  const usuarios = await Usuarios.list({ email });

  return usuarios.length === 0;
}

// Cria uma conta. A senha é guardada como hash, nunca em texto puro.
export async function criarUsuario(
  email: string,
  senha: string,
  perfil: Perfil,
  refId: string,
) {
  return Usuarios.create({
    email: email.toLowerCase().trim(),
    senha: bcrypt.hashSync(senha, 10),
    perfil,
    refId,
  });
}

// Remove a conta de acesso ligada a um cliente ou agente excluído.
export async function removerUsuarioDe(refId: string) {
  const usuarios = await Usuarios.list({ refId });

  for (const usuario of usuarios) {
    await Usuarios.remove(usuario._id);
  }
}
