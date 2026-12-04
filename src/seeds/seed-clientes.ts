import { Clientes, Usuarios, criarUsuario } from "../models";
import { executarSeed } from "./utils";

const clientesParaCadastrar: Array<[string, string, string, string, string, string, number]> = [
  [
    "Ana Clara Souza",
    "111.222.333-01",
    "MG-18.234.501",
    "Rua dos Guajajaras, 120",
    "Analista de sistemas",
    "Tech Minas",
    6800,
  ],
  [
    "Bruno Henrique Lima",
    "111.222.333-02",
    "MG-18.234.502",
    "Av. do Contorno, 850",
    "Engenheiro civil",
    "Construtora Horizonte",
    9200,
  ],
  [
    "Camila Ferreira Alves",
    "111.222.333-03",
    "MG-18.234.503",
    "Rua Pium-í, 430",
    "Médica",
    "Hospital Santa Clara",
    14500,
  ],
  [
    "Daniel Oliveira Costa",
    "111.222.333-04",
    "MG-18.234.504",
    "Rua Padre Eustáquio, 210",
    "Professor",
    "Colégio Integração",
    5100,
  ],
  [
    "Eduarda Martins Rocha",
    "111.222.333-05",
    "MG-18.234.505",
    "Rua Alagoas, 670",
    "Designer",
    "Estúdio Criativo",
    5900,
  ],
  [
    "Felipe Santos Ribeiro",
    "111.222.333-06",
    "MG-18.234.506",
    "Av. Cristiano Machado, 3100",
    "Administrador",
    "Grupo Vale Verde",
    7800,
  ],
  [
    "Gabriela Mendes Silva",
    "111.222.333-07",
    "MG-18.234.507",
    "Rua São Paulo, 1450",
    "Advogada",
    "Mendes e Associados",
    11000,
  ],
  [
    "Gustavo Almeida Nunes",
    "111.222.333-08",
    "MG-18.234.508",
    "Rua Itajubá, 90",
    "Técnico em informática",
    "Data BH",
    4300,
  ],
  [
    "Helena Cardoso Reis",
    "111.222.333-09",
    "MG-18.234.509",
    "Rua Professor Moraes, 300",
    "Arquiteta",
    "Traço Arquitetura",
    8400,
  ],
  [
    "Igor Carvalho Pinto",
    "111.222.333-10",
    "MG-18.234.510",
    "Av. Silva Lobo, 1800",
    "Contador",
    "Contábil Prime",
    7200,
  ],
  [
    "Juliana Castro Melo",
    "111.222.333-11",
    "MG-18.234.511",
    "Rua Rio de Janeiro, 560",
    "Enfermeira",
    "Clínica Vida",
    6200,
  ],
  [
    "Lucas Rodrigues Freitas",
    "111.222.333-12",
    "MG-18.234.512",
    "Rua dos Aimorés, 2100",
    "Desenvolvedor",
    "Nuvem Digital",
    9800,
  ],
  [
    "Mariana Lopes Teixeira",
    "111.222.333-13",
    "MG-18.234.513",
    "Rua Santa Rita Durão, 750",
    "Psicóloga",
    "Consultório próprio",
    6500,
  ],
  [
    "Nicolas Barbosa Dias",
    "111.222.333-14",
    "MG-18.234.514",
    "Av. Amazonas, 4200",
    "Vendedor",
    "Comercial Minas",
    4800,
  ],
  [
    "Olívia Andrade Campos",
    "111.222.333-15",
    "MG-18.234.515",
    "Rua dos Inconfidentes, 130",
    "Engenheira de produção",
    "Indústria Alfa",
    10500,
  ],
  [
    "Pedro Augusto Faria",
    "111.222.333-16",
    "MG-18.234.516",
    "Rua Ouro Preto, 990",
    "Fotógrafo",
    "Autônomo",
    5600,
  ],
  [
    "Rafaela Moreira Cunha",
    "111.222.333-17",
    "MG-18.234.517",
    "Rua Levindo Lopes, 55",
    "Farmacêutica",
    "Drogaria Bem Estar",
    7100,
  ],
  [
    "Samuel Vieira Lopes",
    "111.222.333-18",
    "MG-18.234.518",
    "Av. Raja Gabaglia, 2200",
    "Empresário",
    "SV Soluções",
    13200,
  ],
  [
    "Tainá Ribeiro Machado",
    "111.222.333-19",
    "MG-18.234.519",
    "Rua dos Caetés, 380",
    "Assistente financeira",
    "Banco Regional",
    4700,
  ],
  [
    "Vinícius Araújo Pires",
    "111.222.333-20",
    "MG-18.234.520",
    "Rua Ceará, 1150",
    "Analista de dados",
    "DataLab",
    8900,
  ],
];

executarSeed("Clientes", async () => {
  let quantidadeDeClientesCriados = 0;

  for (
    let indiceDoCliente = 0;
    indiceDoCliente < clientesParaCadastrar.length;
    indiceDoCliente++
  ) {
    const [nome, cpf, rg, endereco, profissao, entidade, rendimento] =
      clientesParaCadastrar[indiceDoCliente];
    // emails de cliente01 até cliente20
    const emailDeDemonstracao = `cliente${String(indiceDoCliente + 1).padStart(2, "0")}@demo.com`;

    if (
      (await Clientes.list({ cpf })).length ||
      (await Usuarios.list({ email: emailDeDemonstracao })).length
    )
      continue;

    const idDoCliente = await Clientes.create({
      nome,
      cpf,
      rg,
      endereco,
      profissao,
      empregos: [{ entidade, rendimento }],
    });

    await criarUsuario(emailDeDemonstracao, "123456", "cliente", idDoCliente);
    quantidadeDeClientesCriados++;
  }
  console.log(
    `${quantidadeDeClientesCriados} clientes adicionados. Senha padrão: 123456.`,
  );
  console.log(
    "Login de demonstração: cliente01@demo.com até cliente20@demo.com.",
  );
});
