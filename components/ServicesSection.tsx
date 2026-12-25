import React from "react";
import { Check } from "lucide-react";
import type { Plan, ProcessStep, Service } from "@/lib/types";
import Reveal from "./Reveal";
import ProcessSteps from "./ProcessSteps";
import ServicesCarousel from "./ServicesCarousel";
import SectionHeading from "./SectionHeading";

export default function ServicesSection({ services, plans, process }: { services: Service[]; plans: Plan[]; process: ProcessStep[] }) {
  return (
    <section id="services" className="relative py-24 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <SectionHeading index="03" section="Services" />
        </Reveal>

        {/* Services — 3D carousel */}
        <Reveal variant="up">
          <ServicesCarousel services={services} />
        </Reveal>

        {process.length > 0 && (
          <>
        {/* Process */}
        <Reveal>
          <h3 className="mt-28 mb-10 text-center text-3xl md:text-4xl font-bold text-foreground">
            My <span className="font-serif italic font-normal text-gradient">process</span>
          </h3>
        </Reveal>
        <ProcessSteps steps={process} />

          </>
        )}

        {plans.length > 0 && (
          <>
        {/* Pricing */}
        <Reveal>
          <h3 className="mt-28 mb-3 text-center text-3xl md:text-4xl font-bold text-foreground">
            Simple <span className="font-serif italic font-normal text-gradient">pricing</span>
          </h3>
          <p className="mb-12 text-center text-muted">Starting prices — every project gets a custom quote.</p>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {plans.map((p, i) => (
            <Reveal key={`${p.name}-${i}`} delay={i * 120} variant="tilt">
              <div
                className={`relative h-full rounded-3xl p-7 md:p-8 flex flex-col ${
                  p.featured ? "shadow-2xl shadow-black/15 md:-translate-y-3" : "card"
                }`}
                style={p.featured ? { background: "var(--accent-gradient)", color: "var(--on-accent)" } : undefined}
              >
                {p.featured && (
                  <span className="absolute top-6 right-6 rounded-full bg-current/15 px-3 py-1 text-[11px] font-semibold">
                    <span style={{ color: "var(--on-accent)" }}>Most popular</span>
                  </span>
                )}
                <p className={`font-semibold ${p.featured ? "" : "text-foreground"}`}>{p.name}</p>
                <p className={`mt-1 text-sm ${p.featured ? "opacity-80" : "text-muted"}`}>{p.note}</p>
                <p className="mt-6 flex items-end gap-1.5">
                  <span className="text-xs opacity-70 mb-2">from</span>
                  <span className={`text-4xl lg:text-5xl font-bold tracking-tight ${p.featured ? "" : "text-foreground"}`}>{p.price}</span>
                </p>
                <ul className={`mt-7 pt-6 space-y-3 flex-1 border-t ${p.featured ? "border-current/20" : "border-line"}`}>
                  {p.features.map((f, j) => (
                    <li key={`${f}-${j}`} className={`flex items-center gap-2.5 text-sm ${p.featured ? "" : "text-foreground/80"}`}>
                      <Check size={16} className={p.featured ? "" : "text-accent"} /> {f}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  className={`mt-8 text-center px-5 py-3.5 rounded-full text-sm font-semibold transition hover:-translate-y-0.5 ${
                    p.featured ? "bg-surface text-foreground shadow-lg" : "btn-gradient"
                  }`}
                >
                  Get started
                </a>
              </div>
            </Reveal>
          ))}
        </div>
          </>
        )}
      </div>
    </section>
  );
}
