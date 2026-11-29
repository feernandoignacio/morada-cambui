'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

// Por enquanto o projeto é só o painel. O site da loja entra aqui depois.
export default function Home() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/painel');
  }, [router]);
  return (
    <p style={{ padding: 40 }}>
      <Link href="/painel">Abrir o painel</Link>
    </p>
  );
}
