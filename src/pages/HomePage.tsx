import { HeroSection } from '@/components/HeroSection';
import { WorkShowcase } from '@/components/WorkShowcase';
import { AboutSection } from '@/components/AboutSection';
import { PlaygroundSection } from '@/components/PlaygroundSection';
import { ContactSection } from '@/components/ContactSection';

interface HomePageProps {
  onNavigateSection: (sectionId: string) => void;
}

export function HomePage({ onNavigateSection }: HomePageProps) {
  return (
    <main id="main-content">
      <HeroSection onNavigateSection={onNavigateSection} />
      <WorkShowcase />
      <AboutSection />
      <PlaygroundSection />
      <ContactSection />
    </main>
  );
}
