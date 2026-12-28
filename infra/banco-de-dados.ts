import { Pool, type QueryResultRow } from "pg";

type GlobalComPool = typeof globalThis & {
  poolDoBanco?: Pool;
};

function obterPool(): Pool {
  const global = globalThis as GlobalComPool;

  if (!global.poolDoBanco) {
    const urlDoBanco = process.env.DATABASE_URL;

    if (!urlDoBanco) {
      throw new Error("A variável de ambiente DATABASE_URL não está definida.");
    }

    global.poolDoBanco = new Pool({ connectionString: urlDoBanco });
  }

  return global.poolDoBanco;
}

export async function consultar<T extends QueryResultRow = QueryResultRow>(
  texto: string,
  valores?: unknown[],
): Promise<T[]> {
  const resultado = await obterPool().query<T>(texto, valores);

  return resultado.rows;
}
