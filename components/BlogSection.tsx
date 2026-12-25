"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Calendar, Clock, X } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import type { BlogPost } from "@/lib/types";
import { defaultPosts } from "@/lib/defaults";
import { useSettings } from "./SettingsProvider";

/** Splits "Dec 12, 2026" into a day number and month for the date stamp. */
function stamp(date: string) {
  const [month, day] = date.replace(",", "").split(" ");
  return { month: month ?? "", day: day ?? "" };
}

/** An article as a 3D book: the cover is the post image; hover opens it to the summary inside. */
function BlogBook({ post, index, author, onOpen }: { post: BlogPost; index: number; author: string; onOpen: () => void }) {
  const { month, day } = stamp(post.date);
  return (
    <div className="bk-slot" style={{ "--i": index } as React.CSSProperties}>
      <button type="button" onClick={onOpen} className="bk" aria-label={`Read: ${post.title}`}>
        <span className="bk-book">
          {/* inside page (under the cover) */}
          <span className="bk-page">
            <span className="flex items-center justify-between text-[11px] text-muted">
              <span className="font-mono text-accent">No. {String(index + 1).padStart(2, "0")}</span>
              <span className="inline-flex items-center gap-1"><Clock size={12} /> {post.readTime}</span>
            </span>
            <span className="bk-page__title">{post.title}</span>
            <span className="bk-page__rule" />
            <span className="bk-page__text">{post.excerpt}</span>
            <span className="bk-page__cta">Read article <ArrowUpRight size={15} /></span>
          </span>

          {/* cover: front shows the image, back is the inside of the cover */}
          <span className="bk-cover">
            <span className="bk-cover__front">
              <Image src={post.image} alt="" fill unoptimized sizes="320px" className="object-cover" />
              <span className="bk-cover__shade" />
              <span className="bk-cover__shine" />
              <span className="bk-tag">{post.tag}</span>
              <span className="bk-stamp"><b>{day}</b>{month}</span>
              <span className="bk-cover__title">{post.title}</span>
              <span className="bk-cover__author">by {author}</span>
            </span>
            <span className="bk-cover__back">
              <span className="bk-quote">&ldquo;</span>
              <span className="text-xs text-muted">Notes on</span>
              <span className="mt-1 font-semibold text-foreground">{post.tag}</span>
              <span className="mt-auto text-[11px] font-mono text-muted">{post.date}</span>
            </span>
          </span>

          <span className="bk-spine"><span>{post.tag}</span></span>
          <span className="bk-edge" />
          <span className="bk-back" />
        </span>
        <span className="bk-floor" aria-hidden />
      </button>
    </div>
  );
}

export default function BlogSection({ posts = defaultPosts }: { posts?: BlogPost[] }) {
  const author = useSettings().shortName;
  const [open, setOpen] = useState<BlogPost | null>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const [shelfIn, setShelfIn] = useState(false);

  // books slide onto the shelf when it scrolls into view
  useEffect(() => {
    const el = shelf.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShelfIn(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Close with Escape and lock page scroll while an article is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <section id="blog" className="relative py-24 md:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <SectionHeading index="05" section="Blog" />
        </Reveal>

        {/* Articles as 3D books on a shelf */}
        <div ref={shelf} className={`bk-shelf ${shelfIn ? "is-in" : ""}`}>
          {posts.map((post, i) => (
            <BlogBook key={post.slug} post={post} index={i} author={author} onOpen={() => setOpen(post)} />
          ))}
          <span className="bk-board" aria-hidden />
        </div>
        <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-muted">Hover a book to open it · click to read</p>
      </div>

      {/* Article reader */}
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-center p-4 bg-black/60 backdrop-blur-sm animate-fade-up" onClick={() => setOpen(null)}>
          <article
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-surface border border-line shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/7]">
              <Image src={open.image} alt={open.title} fill unoptimized className="object-cover" />
              <button
                onClick={() => setOpen(null)}
                className="absolute top-4 right-4 w-10 h-10 grid place-items-center rounded-full bg-black/50 hover:bg-black/80 text-white cursor-pointer"
                aria-label="Close article"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-7 md:p-10">
              <span className="btn-gradient inline-block rounded-full px-3 py-1 text-xs">{open.tag}</span>
              <h3 className="mt-4 text-3xl md:text-4xl font-bold tracking-tight text-foreground leading-tight">{open.title}</h3>
              <div className="mt-4 flex items-center gap-5 text-sm text-muted">
                <span className="flex items-center gap-1.5"><Calendar size={15} /> {open.date}</span>
                <span className="flex items-center gap-1.5"><Clock size={15} /> {open.readTime}</span>
                <span>by {author}</span>
              </div>
              <p className="mt-8 text-lg text-foreground/85 leading-relaxed">{open.excerpt}</p>
              <div className="mt-6 space-y-6">
                {open.content.map((block, i) => (
                  <div key={i}>
                    {block.heading && <h4 className="text-xl font-semibold text-foreground mb-1.5">{block.heading}</h4>}
                    <p className="text-muted leading-relaxed">{block.text}</p>
                  </div>
                ))}
              </div>
              <button onClick={() => setOpen(null)} className="btn-ghost mt-10 px-5 py-3 rounded-full text-sm cursor-pointer">
                Close article
              </button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
