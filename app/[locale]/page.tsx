import { Hero } from '@/components/Hero';
import { ForBusiness } from '@/components/ForBusiness';
import { Statistics } from '@/components/Statistics';
import { ForCandidates } from '@/components/ForCandidates';
import { Features } from '@/components/Features';
import { Testimonials } from '@/components/Testimonials';
import { FAQ } from '@/components/FAQ';
import { CTA } from '@/components/CTA';

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <ForBusiness />
      <Statistics />
      <ForCandidates />
      <Features />
      <Testimonials />
      <FAQ />
      <CTA />
    </main>
  );
}
