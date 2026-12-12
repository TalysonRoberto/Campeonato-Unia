'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const INTERVALO_ATUALIZACAO_MS = 10_000;

export default function AtualizacaoAutomatica() {
  const router = useRouter();

  useEffect(() => {
    const intervalo = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        router.refresh();
      }
    }, INTERVALO_ATUALIZACAO_MS);

    return () => window.clearInterval(intervalo);
  }, [router]);

  return null;
}
