import { Agentes, Usuarios, criarUsuario } from "../models";
import { executarSeed } from "./utils";

const agentesParaCadastrar = [
  {
    nome: "Banco Horizonte S.A.",
    cnpj: "12.345.678/0001-90",
    endereco: "Av. Afonso Pena, 1500 - Belo Horizonte/MG",
    tipo: "banco" as const,
    email: "horizonte@demo.com",
  },
  {
    nome: "Banco União de Crédito",
    cnpj: "23.456.789/0001-01",
    endereco: "Rua da Bahia, 800 - Belo Horizonte/MG",
    tipo: "banco" as const,
    email: "uniao@demo.com",
  },
  {
    nome: "Financeira Minas Brasil",
    cnpj: "34.567.890/0001-12",
    endereco: "Av. Brasil, 1200 - Belo Horizonte/MG",
    tipo: "banco" as const,
    email: "minasbrasil@demo.com",
  },
  {
    nome: "Locadora Via Livre",
    cnpj: "45.678.901/0001-23",
    endereco: "Av. Amazonas, 2400 - Belo Horizonte/MG",
    tipo: "empresa" as const,
    email: "vialivre@demo.com",
  },
  {
    nome: "Mobilidade Urbana Ltda.",
    cnpj: "56.789.012/0001-34",
    endereco: "Rua dos Timbiras, 400 - Belo Horizonte/MG",
    tipo: "empresa" as const,
    email: "mobilidade@demo.com",
  },
  {
    nome: "Frota Fácil Aluguel de Carros",
    cnpj: "67.890.123/0001-45",
    endereco: "Av. Contorno, 5100 - Belo Horizonte/MG",
    tipo: "empresa" as const,
    email: "frotafacil@demo.com",
  },
  {
    nome: "Banco Central do Cerrado",
    cnpj: "78.901.234/0001-56",
    endereco: "Praça Sete, 70 - Belo Horizonte/MG",
    tipo: "banco" as const,
    email: "cerrado@demo.com",
  },
  {
    nome: "Aluga Minas Veículos",
    cnpj: "89.012.345/0001-67",
    endereco: "Rua Curitiba, 950 - Belo Horizonte/MG",
    tipo: "empresa" as const,
    email: "alugaminas@demo.com",
  },
];

executarSeed("Agentes", async () => {
  let quantidadeDeAgentesCriados = 0;

  for (const agenteParaCadastrar of agentesParaCadastrar) {
    // pula agentes que já existem
    const usuariosExistentes = await Usuarios.list({
      email: agenteParaCadastrar.email,
    });

    if (usuariosExistentes.length) continue;

    const { email, ...dadosDoAgente } = agenteParaCadastrar;
    const idDoAgente = await Agentes.create(dadosDoAgente);

    await criarUsuario(email, "123456", "agente", idDoAgente);
    quantidadeDeAgentesCriados++;
  }
  console.log(
    `${quantidadeDeAgentesCriados} agentes adicionados. Senha padrão: 123456.`,
  );
  console.log(
    "Acessos:",
    agentesParaCadastrar.map(({ email }) => email).join(", "),
  );
});
