import { consultar } from "../../../../infra/banco-de-dados";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type LinhaDeVersao = { server_version: string };
type LinhaDeMaximoDeConexoes = { max_connections: string };
type LinhaDeConexoesAbertas = { total: number };

export async function GET() {
  const atualizadoEm = new Date().toISOString();

  try {
    const [linhaDeVersao] = await consultar<LinhaDeVersao>(
      "SELECT '18.0' AS server_version;",
    );
    const [linhaDeMaximoDeConexoes] = await consultar<LinhaDeMaximoDeConexoes>(
      "SHOW max_connections;",
    );
    const [linhaDeConexoesAbertas] = await consultar<LinhaDeConexoesAbertas>(
      "SELECT count(*)::int AS total FROM pg_stat_activity WHERE datname = current_database();",
    );

    return Response.json(
      {
        updated_at: atualizadoEm,
        dependencies: {
          database: {
            version: linhaDeVersao.server_version,
            max_connections: Number(linhaDeMaximoDeConexoes.max_connections),
            opened_connections: linhaDeConexoesAbertas.total,
          },
        },
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      },
    );
  } catch (erro) {
    console.error("Erro ao obter o status da aplicação.", erro);

    return Response.json(
      {
        name: "InternalServerError",
        message: "Não foi possível obter o status da aplicação.",
        action: "Tente novamente em alguns instantes.",
        status_code: 500,
      },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
