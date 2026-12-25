import HomeSection from "@/components/HomeSection";
import AboutSection from "@/components/AboutSection";
import ResumeSection from "@/components/ResumeSection";
import ServicesSection from "@/components/ServicesSection";
import PortfolioSection from "@/components/PortfolioSection";
import ToolsSection from "@/components/ToolsSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import BlogSection from "@/components/BlogSection";
import ContactSection from "@/components/ContactSection";
import { getSiteContent } from "@/lib/content";

// Re-read the database at most every 5 minutes; admin edits refresh the page immediately.
export const revalidate = 300;

export default async function HomePage() {
  const content = await getSiteContent();
  return (
    <>
      <HomeSection />
      <AboutSection services={content.services} />
      <ResumeSection timeline={content.timeline} skills={content.skills} certifications={content.certifications} />
      <ServicesSection services={content.services} plans={content.plans} process={content.process} />
      {content.projects.length > 0 && <PortfolioSection projects={content.projects} />}
      {content.tools.length > 0 && <ToolsSection tools={content.tools} />}
      {content.testimonials.length > 0 && <TestimonialsSection testimonials={content.testimonials} />}
      {content.posts.length > 0 && <BlogSection posts={content.posts} />}
      <ContactSection />
    </>
  );
}
