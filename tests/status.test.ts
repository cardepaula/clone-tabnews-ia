import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, inject, test } from "vitest";
import { carregarVariaveisDeAmbiente } from "./ambiente";

const URL_BASE = inject("urlBase");

type CorpoDaResposta = {
  updated_at: string;
  dependencies: {
    database: {
      version: string;
      max_connections: number;
      opened_connections: number;
    };
  };
};

describe("GET /api/v1/status", () => {
  let clienteDoBanco: Client;

  beforeAll(async () => {
    carregarVariaveisDeAmbiente();
    clienteDoBanco = new Client({ connectionString: process.env.DATABASE_URL });
    await clienteDoBanco.connect();
  });

  afterAll(async () => {
    await clienteDoBanco.end();
  });

  test("retorna a data/hora atual e informações reais do banco", async () => {
    const antesDaRequisicao = Date.now();
    const resposta = await fetch(`${URL_BASE}/api/v1/status`);
    const depoisDaRequisicao = Date.now();
    const corpo = (await resposta.json()) as CorpoDaResposta;

    expect(resposta.status).toBe(200);
    expect(resposta.headers.get("content-type")).toMatch(/^application\/json/);

    const dataAtualizada = new Date(corpo.updated_at).getTime();
    expect(Number.isNaN(dataAtualizada)).toBe(false);
    expect(dataAtualizada).toBeGreaterThanOrEqual(antesDaRequisicao - 1000);
    expect(dataAtualizada).toBeLessThanOrEqual(depoisDaRequisicao + 1000);

    const resultadoDaVersao = await clienteDoBanco.query<{
      server_version: string;
    }>("SHOW server_version;");
    const resultadoDoMaximo = await clienteDoBanco.query<{
      max_connections: string;
    }>("SHOW max_connections;");

    const { database } = corpo.dependencies;

    expect(database.version).toBe(resultadoDaVersao.rows[0].server_version);
    expect(database.version).toMatch(/19\.0/);
    expect(database.max_connections).toBe(
      Number(resultadoDoMaximo.rows[0].max_connections),
    );
    expect(Number.isInteger(database.opened_connections)).toBe(true);
    expect(database.opened_connections).toBeGreaterThanOrEqual(1);
    expect(database.opened_connections).toBeLessThanOrEqual(
      database.max_connections,
    );
  });
});
