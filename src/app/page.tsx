import { Hero } from '@/components/Hero';
import { Store } from '@/components/Store';
import { TypeIndex } from '@/components/TypeIndex';
import { Visit } from '@/components/Visit';

export default function Home() {
  return (
    <main>
      <Hero />
      <TypeIndex />
      <Store />
      <Visit />
    </main>
  );
}
