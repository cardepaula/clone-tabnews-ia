import { describe, expect, inject, test } from "vitest";

const URL_BASE = inject("urlBase");

describe("Rotas da aplicação", () => {
  test("a home responde 200 e mostra 'Em construção'", async () => {
    const resposta = await fetch(`${URL_BASE}/`);
    const html = await resposta.text();

    expect(resposta.status).toBe(200);
    expect(html).toMatch(/Em construção/i);
  });

  test("um endereço que não existe responde 404", async () => {
    const resposta = await fetch(`${URL_BASE}/endereco-que-nao-existe`);

    expect(resposta.status).toBe(404);
  });
});
