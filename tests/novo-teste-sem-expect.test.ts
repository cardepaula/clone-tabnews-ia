import { test } from "vitest";

test("teste novo sem expect", () => {
  const resultado = 1 + 1;

  if (resultado !== 2) {
    throw new Error("Resultado inesperado");
  }
});
