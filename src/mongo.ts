import { randomUUID } from "crypto";
import { Db, MongoClient } from "mongodb";

// O endereço pode ser alterado pelo arquivo .env.
const client = new MongoClient(
  process.env.MONGO_URL ?? "mongodb://localhost:27017",
);

let db: Db;

// Deve ser chamado antes de qualquer operação nas coleções.
export async function init() {
  await client.connect();
  db = client.db(process.env.MONGO_DB ?? "locadora");
}

// Fecha a conexão com o banco de dados.
export const fechar = () => client.close();

/**
 * Cria um conjunto simples de operações para uma coleção.
 * Assim, os controllers podem listar, buscar, cadastrar, editar e excluir dados
 * sem repetir os comandos do MongoDB.
 */
export function col<T extends { _id: string }>(nome: string) {
  const colecao = () =>
    db.collection<{ _id: string } & Record<string, unknown>>(nome);

  return {
    async list(filtro: object = {}): Promise<T[]> {
      return (await colecao().find(filtro).toArray()) as unknown as T[];
    },

    async get(id: string): Promise<T | null> {
      return (await colecao().findOne({ _id: id })) as unknown as T | null;
    },

    async create(documento: Omit<T, "_id">): Promise<string> {
      const id = randomUUID();

      await colecao().insertOne({ ...documento, _id: id });

      return id;
    },

    async update(id: string, alteracoes: Partial<Omit<T, "_id">>) {
      await colecao().updateOne({ _id: id }, { $set: alteracoes });
    },

    async remove(id: string) {
      await colecao().deleteOne({ _id: id });
    },
  };
}
