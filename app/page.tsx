"use client";

import { useEffect, useRef, useState } from "react";

export default function Home() {
  const [mostrarMensagem, setMostrarMensagem] = useState<boolean>();
  const botaoRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (mostrarMensagem !== undefined) {
      botaoRef.current?.focus();
    }
  }, [mostrarMensagem]);

  return (
    <main>
      {mostrarMensagem ? (
        <section aria-live="polite">
          <h1>Parabéns! Você ganhou um abraço</h1>
          <button
            type="button"
            ref={botaoRef}
            onClick={() => setMostrarMensagem(false)}
          >
            Voltar ao início
          </button>
        </section>
      ) : (
        <button
          type="button"
          ref={botaoRef}
          onClick={() => setMostrarMensagem(true)}
        >
          Clique aqui
        </button>
      )}
    </main>
  );
}
