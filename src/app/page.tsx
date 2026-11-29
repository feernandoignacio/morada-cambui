import { redirect } from 'next/navigation';

// Por enquanto o projeto é só o painel. O site da loja entra aqui depois.
export default function Home() {
  redirect('/painel');
}
