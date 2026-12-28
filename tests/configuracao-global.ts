import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { TestProject } from "vitest/node";
import { carregarVariaveisDeAmbiente } from "./ambiente";

declare module "vitest" {
  export interface ProvidedContext {
    urlBase: string;
  }
}

const DIRETORIO_RAIZ = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const CAMINHO_NEXT = path.join(
  DIRETORIO_RAIZ,
  "node_modules",
  "next",
  "dist",
  "bin",
  "next",
);

const TEMPO_MAXIMO_ESPERA_MS = 60_000;
const INTERVALO_VERIFICACAO_MS = 200;
const TEMPO_MAXIMO_ENCERRAMENTO_MS = 10_000;

function obterPortaLivre(): Promise<number> {
  return new Promise((resolver, rejeitar) => {
    const servidor = createServer();

    servidor.once("error", rejeitar);
    servidor.listen(0, "127.0.0.1", () => {
      const endereco = servidor.address();

      if (endereco === null || typeof endereco === "string") {
        servidor.close();
        rejeitar(new Error("Não foi possível obter uma porta livre."));
        return;
      }

      const porta = endereco.port;
      servidor.close((erro) => {
        if (erro) {
          rejeitar(erro);
          return;
        }
        resolver(porta);
      });
    });
  });
}

function iniciarServidor(porta: number): ChildProcess {
  return spawn(
    process.execPath,
    [CAMINHO_NEXT, "start", "--hostname", "127.0.0.1", "--port", String(porta)],
    {
      cwd: DIRETORIO_RAIZ,
      stdio: "inherit",
    },
  );
}

async function aguardarServidorPronto(
  urlBase: string,
  processo: ChildProcess,
): Promise<void> {
  const prazo = Date.now() + TEMPO_MAXIMO_ESPERA_MS;

  while (Date.now() < prazo) {
    if (processo.exitCode !== null || processo.signalCode !== null) {
      throw new Error(
        `O servidor foi encerrado antes de ficar pronto (código de saída: ${
          processo.exitCode ?? processo.signalCode
        }).`,
      );
    }

    try {
      await fetch(urlBase);
      return;
    } catch {
      await new Promise((resolver) =>
        setTimeout(resolver, INTERVALO_VERIFICACAO_MS),
      );
    }
  }

  throw new Error(`O servidor não respondeu em ${TEMPO_MAXIMO_ESPERA_MS} ms.`);
}

function aguardarEncerramento(
  processo: ChildProcess,
  tempoMaximoMs: number,
): Promise<boolean> {
  if (processo.exitCode !== null || processo.signalCode !== null) {
    return Promise.resolve(true);
  }

  return new Promise((resolver) => {
    const temporizador = setTimeout(() => {
      processo.off("exit", aoSair);
      resolver(false);
    }, tempoMaximoMs);

    function aoSair() {
      clearTimeout(temporizador);
      resolver(true);
    }

    processo.once("exit", aoSair);
  });
}

async function encerrarServidor(processo: ChildProcess): Promise<void> {
  if (processo.exitCode !== null || processo.signalCode !== null) {
    return;
  }

  processo.kill("SIGTERM");

  const encerrou = await aguardarEncerramento(
    processo,
    TEMPO_MAXIMO_ENCERRAMENTO_MS,
  );

  if (!encerrou) {
    processo.kill("SIGKILL");
    await aguardarEncerramento(processo, TEMPO_MAXIMO_ENCERRAMENTO_MS);
  }
}

export default async function configurar(projeto: TestProject) {
  carregarVariaveisDeAmbiente();

  const porta = await obterPortaLivre();
  const urlBase = `http://127.0.0.1:${porta}`;
  const processo = iniciarServidor(porta);

  try {
    await aguardarServidorPronto(urlBase, processo);
  } catch (erro) {
    await encerrarServidor(processo);
    throw erro;
  }

  projeto.provide("urlBase", urlBase);

  return async () => {
    await encerrarServidor(processo);
  };
}
