import type { Metadata } from "next";
import { headers } from "next/headers";
import { Award, Briefcase, Calendar, FolderKanban, GraduationCap, Link2, Mail, MapPin, Phone, Sparkles, User, Wrench } from "lucide-react";
import { getSettings, getSiteContent } from "@/lib/content";
import { iconOf } from "@/lib/icons";
import { parseStat, socialKeys, socialLabels } from "@/lib/settings";
import CvToolbar from "@/components/cv/CvToolbar";
import "./cv.css";

// Always built from the latest saved details, so admin changes show up straight away.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  // The PDF file name comes from the page title
  return { title: { absolute: `${s.fullName} — Resume` }, robots: { index: false } };
}

const clean = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const stripStars = (t: string) => t.replace(/\*/g, "");

export default async function CvPage({ searchParams }: { searchParams: Promise<{ print?: string }> }) {
  const [{ print }, s, c, h] = await Promise.all([searchParams, getSettings(), getSiteContent(), headers()]);
  const host = h.get("host") ?? "";
  const site = host && !host.startsWith("localhost") ? host : "";

  const experience = c.timeline.filter((t) => t.type === "experience");
  const education = c.timeline.filter((t) => t.type === "education");
  const socials = socialKeys.filter((k) => s[k]).map((k) => ({ label: socialLabels[k], url: s[k] }));
  const stats = [
    { value: s.statYears, label: "Years experience" },
    { value: s.statProjects, label: "Projects" },
    { value: s.statClients, label: "Happy clients" },
  ].filter((x) => parseStat(x.value).value > 0 || x.value);
  const toolGroups = Array.from(new Set(c.tools.map((t) => t.group)));

  return (
    <div className="cv-root">
      <CvToolbar autoPrint={print === "1"} />

      {/* repeats the sidebar colour on every printed page */}
      <span className="cv-side-bg" aria-hidden />
      <article className="cv-page">
        {/* ── Sidebar ── */}
        <aside className="cv-side">
          <span className="cv-blob cv-blob--1" aria-hidden />
          <span className="cv-blob cv-blob--2" aria-hidden />

          <div className="cv-photo">
            {s.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.photo} alt={s.fullName} />
            ) : (
              <span>{s.initials}</span>
            )}
          </div>

          <section className="cv-side__block">
            <h3>Contact</h3>
            <ul className="cv-contact">
              {s.email && (
                <li>
                  <Mail size={12} /> {s.email}
                </li>
              )}
              {s.phone && (
                <li>
                  <Phone size={12} /> {s.phone}
                </li>
              )}
              {s.location && (
                <li>
                  <MapPin size={12} /> {s.location}
                </li>
              )}
              {site && (
                <li>
                  <Link2 size={12} /> {site}
                </li>
              )}
              {socials.map((x) => (
                <li key={x.label}>
                  <Link2 size={12} /> {clean(x.url)}
                </li>
              ))}
            </ul>
          </section>

          {c.skills.length > 0 && (
            <section className="cv-side__block">
              <h3>Skills</h3>
              <ul className="cv-skills">
                {c.skills.map((k) => (
                  <li key={k.name}>
                    <span className="cv-skills__row">
                      <span>{k.name}</span>
                      <span>{k.level}%</span>
                    </span>
                    <span className="cv-skills__track">
                      <span style={{ width: `${Math.max(0, Math.min(100, k.level))}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {c.tools.length > 0 && (
            <section className="cv-side__block">
              <h3>Tools</h3>
              {toolGroups.map((g) => (
                <div key={g} className="cv-toolgroup">
                  <p>{g}</p>
                  <ul>
                    {c.tools
                      .filter((t) => t.group === g)
                      .map((t) => (
                        <li key={t.name}>
                          <span className="cv-tooldot" style={{ background: t.color }} />
                          {t.name}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {c.certifications.length > 0 && (
            <section className="cv-side__block">
              <h3>Certifications</h3>
              <ul className="cv-side-certs">
                {c.certifications.map((ce) => (
                  <li key={ce.title}>
                    <Award size={12} />
                    <span>
                      <strong>{ce.title}</strong>
                      <span>{[ce.issuer, ce.year].filter(Boolean).join(" · ")}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="cv-side__block">
            <h3>Details</h3>
            <dl className="cv-details">
              {s.age && (
                <>
                  <dt>Age</dt>
                  <dd>{s.age}</dd>
                </>
              )}
              {s.from && (
                <>
                  <dt>From</dt>
                  <dd>{s.from}</dd>
                </>
              )}
              {s.basedIn && (
                <>
                  <dt>Based in</dt>
                  <dd>{s.basedIn}</dd>
                </>
              )}
              {s.freelanceStatus && (
                <>
                  <dt>Freelance</dt>
                  <dd>{s.freelanceStatus}</dd>
                </>
              )}
            </dl>
          </section>
        </aside>

        {/* ── Main column ── */}
        <main className="cv-main">
          <header className="cv-head">
            <p className="cv-head__hello">Hello, I&apos;m</p>
            <h1>{s.fullName}</h1>
            <p className="cv-head__title">{s.title}</p>
            <span className="cv-head__bar" aria-hidden />
          </header>

          <section className="cv-sec cv-sec--blue">
            <h2>
              <span className="cv-sec__icon"><User size={13} /></span> Profile
            </h2>
            <p className="cv-lead">{stripStars(s.aboutHeadline)}</p>
            <p className="cv-text">{s.aboutText}</p>
            {stats.length > 0 && (
              <div className="cv-stats">
                {stats.map((x, i) => (
                  <div key={x.label} className={`cv-stat cv-stat--${i}`}>
                    <strong>{x.value}</strong>
                    <span>{x.label}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {experience.length > 0 && (
            <section className="cv-sec cv-sec--violet">
              <h2>
                <span className="cv-sec__icon"><Briefcase size={13} /></span> Experience
              </h2>
              <ol className="cv-timeline">
                {experience.map((t) => (
                  <li key={t.id}>
                    <div className="cv-timeline__top">
                      <h4>{t.title}</h4>
                      <span className="cv-chip">
                        <Calendar size={10} /> {t.period}
                      </span>
                    </div>
                    {t.subtitle && <p className="cv-timeline__org">{t.subtitle}</p>}
                    <p className="cv-text">{t.description}</p>
                    {t.highlights.length > 0 && (
                      <ul className="cv-bullets">
                        {t.highlights.slice(0, 2).map((hl) => (
                          <li key={hl}>{hl}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {education.length > 0 && (
            <section className="cv-sec cv-sec--teal">
              <h2>
                <span className="cv-sec__icon"><GraduationCap size={13} /></span> Education
              </h2>
              <ol className="cv-timeline">
                {education.map((t) => (
                  <li key={t.id}>
                    <div className="cv-timeline__top">
                      <h4>{t.title}</h4>
                      <span className="cv-chip">
                        <Calendar size={10} /> {t.period}
                      </span>
                    </div>
                    {t.subtitle && <p className="cv-timeline__org">{t.subtitle}</p>}
                    <p className="cv-text">{t.description}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {c.services.length > 0 && (
            <section className="cv-sec cv-sec--amber">
              <h2>
                <span className="cv-sec__icon"><Sparkles size={13} /></span> What I do
              </h2>
              <div className="cv-services">
                {c.services.map((sv, i) => {
                  const Icon = iconOf(sv.icon);
                  return (
                    <div key={sv.title} className={`cv-service cv-service--${i % 4}`}>
                      <span className="cv-service__icon">
                        <Icon size={13} />
                      </span>
                      <div>
                        <h4>{sv.title}</h4>
                        <p>{sv.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {c.projects.length > 0 && (
            <section className="cv-sec cv-sec--pink">
              <h2>
                <span className="cv-sec__icon"><FolderKanban size={13} /></span> Selected projects
              </h2>
              <div className="cv-projects">
                {c.projects.slice(0, 4).map((p) => (
                  <div key={p.id} className="cv-project">
                    <div className="cv-timeline__top">
                      <h4>{p.title}</h4>
                      <span className="cv-chip">{p.category}</span>
                    </div>
                    <p className="cv-text">{p.description}</p>
                    <p className="cv-tags">{p.tags.slice(0, 4).join(" · ")}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <footer className="cv-foot">
            <Wrench size={10} /> Generated from {site || "my portfolio"} · {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </footer>
        </main>
      </article>
    </div>
  );
}
