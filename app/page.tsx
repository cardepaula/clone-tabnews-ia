import Confete from "./confete";

export const revalidate = 60;

const FORMATADOR_DE_NUMERO = new Intl.NumberFormat("pt-BR");
const URL_API_TABNEWS =
  "https://www.tabnews.com.br/api/v1/contents?strategy=new&per_page=1";
const SITE_OFICIAL_TABNEWS = "https://www.tabnews.com.br";

async function obterTotalDeConteudos(): Promise<number | null> {
  try {
    const resposta = await fetch(URL_API_TABNEWS, {
      next: { revalidate: 60 },
    });

    if (!resposta.ok) {
      return null;
    }

    const total = Number(resposta.headers.get("x-pagination-total-rows"));

    return Number.isInteger(total) ? total : null;
  } catch (erro) {
    console.error(
      "Não foi possível obter o total de conteúdos do TabNews.",
      erro,
    );
    return null;
  }
}

export default async function Home() {
  const totalDeConteudos = await obterTotalDeConteudos();
  const totalFormatado =
    totalDeConteudos === null
      ? null
      : FORMATADOR_DE_NUMERO.format(totalDeConteudos);

  return (
    <main>
      <Confete />
      <section className="cartao">
        <span className="selo">Em construção</span>
        <h1 className="frase">
          Estamos neste exato momento reconstruindo o TabNews, um lugar na
          internet para quem trabalha com tecnologia e precisa consumir
          conteúdos com valor concreto
        </h1>
        <p className="total">
          <span className="total-rotulo">
            Total de conteúdos publicados no TabNews
          </span>
          {totalFormatado !== null ? (
            <strong className="total-numero">{totalFormatado}</strong>
          ) : (
            <span className="total-indisponivel">
              Indisponível no momento. Recarregue a página para tentar
              novamente.
            </span>
          )}
        </p>
        <a
          className="link-oficial"
          href={SITE_OFICIAL_TABNEWS}
          target="_blank"
          rel="noopener noreferrer"
        >
          Visite o site oficial do TabNews
        </a>
      </section>
    </main>
  );
}
