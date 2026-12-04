import { conectarAoBanco, fecharConexao } from "../mongo";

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

export function dataAtualDeslocadaEmDias(quantidadeDeDias: number) {
  const dataDeslocada = new Date();

  dataDeslocada.setDate(dataDeslocada.getDate() + quantidadeDeDias);

  return dataDeslocada.toISOString().slice(0, 10);
}
