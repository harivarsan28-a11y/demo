import React from "react";
import { Quote, Star } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import type { Testimonial } from "@/lib/types";
import { defaultTestimonials } from "@/lib/defaults";


export default function TestimonialsSection({ testimonials = defaultTestimonials }: { testimonials?: Testimonial[] }) {
  return (
    <section id="testimonials" className="relative py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <SectionHeading index="✦" section="Testimonials" />
        </Reveal>

        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <Reveal key={i} delay={i * 120} variant="zoom" className={i === 1 ? "md:translate-y-8" : ""}>
              <figure className={`card card-hover relative h-full p-7 flex flex-col ${i === 1 ? "glow-border" : ""}`}>
                <span className="btn-gradient absolute -top-5 left-7 w-10 h-10 rounded-xl grid place-items-center">
                  <Quote size={18} />
                </span>
                <div className="flex gap-0.5 mt-3 text-amber-400">
                  {Array.from({ length: t.rating }).map((_, s) => (
                    <Star key={s} size={16} fill="currentColor" strokeWidth={0} />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-foreground/85 leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 pt-5 border-t border-line flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full grid place-items-center text-sm font-bold text-accent bg-accent/10 ring-1 ring-accent/20">
                    {t.name.split(" ").map((w) => w[0]).join("")}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-foreground">{t.name}</span>
                    <span className="block text-xs text-muted">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
