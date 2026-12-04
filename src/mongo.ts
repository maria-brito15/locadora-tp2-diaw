import { randomUUID } from "crypto";
import { Db, MongoClient } from "mongodb";

const clienteMongo = new MongoClient(
  process.env.MONGO_URL ?? "mongodb://localhost:27017",
);

let bancoDeDados: Db;

// chamar antes de usar qualquer coleção
export async function conectarAoBanco() {
  await clienteMongo.connect();
  bancoDeDados = clienteMongo.db(process.env.MONGO_DB ?? "locadora");
}

export const fecharConexao = () => clienteMongo.close();

// operações básicas de uma coleção, usadas pelos controllers
export function criarColecao<Documento extends { _id: string }>(
  nomeDaColecao: string,
) {
  const obterColecaoMongo = () =>
    bancoDeDados.collection<{ _id: string } & Record<string, unknown>>(
      nomeDaColecao,
    );

  return {
    async list(filtroDeBusca: object = {}): Promise<Documento[]> {
      return (await obterColecaoMongo()
        .find(filtroDeBusca)
        .toArray()) as unknown as Documento[];
    },

    async get(idDoDocumento: string): Promise<Documento | null> {
      return (await obterColecaoMongo().findOne({
        _id: idDoDocumento,
      })) as unknown as Documento | null;
    },

    async create(novoDocumento: Omit<Documento, "_id">): Promise<string> {
      const idGerado = randomUUID();

      await obterColecaoMongo().insertOne({
        ...novoDocumento,
        _id: idGerado,
      });

      return idGerado;
    },

    async update(
      idDoDocumento: string,
      camposAlterados: Partial<Omit<Documento, "_id">>,
    ) {
      await obterColecaoMongo().updateOne(
        { _id: idDoDocumento },
        { $set: camposAlterados },
      );
    },

    async remove(idDoDocumento: string) {
      await obterColecaoMongo().deleteOne({ _id: idDoDocumento });
    },
  };
}
