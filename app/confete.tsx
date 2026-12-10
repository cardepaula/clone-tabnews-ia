"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const DURACAO_CONFETE_MS = 8000;

type Dimensoes = {
  largura: number;
  altura: number;
};

export default function Confete() {
  const [dimensoes, setDimensoes] = useState<Dimensoes | null>(null);

  useEffect(() => {
    let quadro: number | null = null;

    function atualizarDimensoes() {
      if (quadro !== null) {
        return;
      }

      quadro = window.requestAnimationFrame(() => {
        quadro = null;
        setDimensoes({
          largura: window.innerWidth,
          altura: window.innerHeight,
        });
      });
    }

    function encerrarConfete() {
      window.removeEventListener("resize", atualizarDimensoes);

      if (quadro !== null) {
        window.cancelAnimationFrame(quadro);
        quadro = null;
      }

      setDimensoes(null);
    }

    atualizarDimensoes();
    window.addEventListener("resize", atualizarDimensoes);

    const temporizador = window.setTimeout(encerrarConfete, DURACAO_CONFETE_MS);

    return () => {
      window.removeEventListener("resize", atualizarDimensoes);

      if (quadro !== null) {
        window.cancelAnimationFrame(quadro);
      }

      window.clearTimeout(temporizador);
    };
  }, []);

  if (dimensoes === null) {
    return null;
  }

  return (
    <div className="confete" aria-hidden="true">
      <Confetti
        width={dimensoes.largura}
        height={dimensoes.altura}
        numberOfPieces={220}
        recycle={false}
      />
    </div>
  );
}
