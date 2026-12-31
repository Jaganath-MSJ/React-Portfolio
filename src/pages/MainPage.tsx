import { Hero } from '@/features/hero/Hero';
import { About } from '@/features/about/About';
import { ProjectsSection } from '@/features/projects/ProjectsSection';
import { Stack } from '@/features/stack/Stack';
import { Timeline } from '@/features/timeline/Timeline';
import { Contact } from '@/features/contact/Contact';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export function MainPage() {
  usePageTitle('home');
  return (
    <>
      <Hero />
      <About />
      <ProjectsSection />
      <Stack />
      <Timeline />
      <Contact />
    </>
  );
}
