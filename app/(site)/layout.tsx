import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import SettingsProvider from "@/components/SettingsProvider";
import VisitTracker from "@/components/VisitTracker";
import Preloader from "@/components/Preloader";
import { getSettings } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { absolute: s.seoTitle, template: `%s | ${s.fullName}` },
    description: s.seoDescription,
    openGraph: { title: s.seoTitle, description: s.seoDescription, type: "website" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <SettingsProvider settings={settings}>
      <Preloader />
      <SiteShell>{children}</SiteShell>
      <VisitTracker />
    </SettingsProvider>
  );
}
