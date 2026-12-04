import { conectarAoBanco, fecharConexao } from "../mongo";

// abre e fecha a conexão em volta de cada seed
export async function executarSeed(
  nomeDoSeed: string,
  acaoDoSeed: () => Promise<void>,
) {
  try {
    await conectarAoBanco();
    console.log(`\n=== ${nomeDoSeed} ===`);
    await acaoDoSeed();
    console.log(`Seed concluído: ${nomeDoSeed}`);
  } catch (erroOcorrido) {
    console.error(`Erro ao executar ${nomeDoSeed}:`, erroOcorrido);
    process.exitCode = 1;
  } finally {
    await fecharConexao();
  }
}

// hoje mais n dias, no formato aaaa-mm-dd
export function dataAtualDeslocadaEmDias(quantidadeDeDias: number) {
  const dataDeslocada = new Date();

  dataDeslocada.setDate(dataDeslocada.getDate() + quantidadeDeDias);

  return dataDeslocada.toISOString().slice(0, 10);
}
