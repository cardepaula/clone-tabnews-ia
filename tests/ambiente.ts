import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIRETORIO_RAIZ = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

export function carregarVariaveisDeAmbiente(): void {
  const caminhoDoArquivo = path.join(DIRETORIO_RAIZ, ".env.development");

  if (existsSync(caminhoDoArquivo)) {
    process.loadEnvFile(caminhoDoArquivo);
  }

  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL não está definida. Crie o arquivo .env.development ou defina a variável de ambiente.",
    );
  }
}
