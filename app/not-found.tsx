import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="relative min-h-[80vh] grid place-items-center px-6 pt-32 pb-20 text-center">
      <div className="animate-fade-up">
        <p className="eyebrow">Error 404</p>
        <h1 className="mt-4 text-[7rem] md:text-[10rem] font-black leading-none tracking-tighter text-gradient">404</h1>
        <p className="mt-4 text-2xl md:text-3xl font-bold text-foreground">
          This page took a <span className="font-serif italic font-normal text-gradient">wrong turn</span>.
        </p>
        <p className="mt-3 text-muted max-w-md mx-auto">
          The page you&apos;re looking for doesn&apos;t exist. Everything lives on the home page now.
        </p>
        <Link href="/" className="btn-gradient mt-9 inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm">
          <ArrowLeft size={16} /> Back to home
        </Link>
      </div>
    </section>
  );
}
