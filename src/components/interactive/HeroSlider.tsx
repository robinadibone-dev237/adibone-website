"use client";

import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ArrowIcon } from "../Icons";
import { SplitWords } from "../SplitWords";
import { MotionToggle } from "./MotionToggle";

export type HeroSlide = {
  image: StaticImageData;
  eyebrow: string;
  title: string;
  text: string;
};

const DELAY = 7000;

// Home hero carousel, like the old site's slider: one photo and one message per slide, the title
// rising word by word at each change, arrows and a 01 / 03 counter with a progress bar.
// Slide 1 holds the page's h1; the other titles are paragraphs styled the same way.
// Autoplay pauses on hover and keyboard focus, can be stopped with the pause button (WCAG 2.2.2),
// and is off for visitors who ask for reduced motion (no button then: nothing moves).
export function HeroSlider({
  slides,
  labels,
}: {
  slides: HeroSlide[];
  labels: { label: string; prev: string; next: string; pause: string };
}) {
  const [index, setIndex] = useState(0);
  // After the first change, slides animate at once (no loading-screen delay).
  const [replayed, setReplayed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  // Stopped by the visitor with the pause button: stays stopped until they press it again.
  const [stopped, setStopped] = useState(false);
  const count = slides.length;

  const go = useCallback(
    (next: number) => {
      setIndex(((next % count) + count) % count);
      setReplayed(true);
    },
    [count],
  );

  useEffect(() => {
    setAutoplay(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!autoplay || paused || stopped) return;
    const timer = window.setTimeout(() => go(index + 1), DELAY);
    return () => window.clearTimeout(timer);
  }, [autoplay, paused, stopped, index, go]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label={labels.label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <Image
          key={i}
          className={`hero-photo hero-slide${i === index ? " is-active" : ""}`}
          src={s.image}
          alt=""
          fill
          priority={i === 0}
          placeholder="blur"
          sizes="100vw"
        />
      ))}
      <div className="container hero-inner">
        <div className="slides">
          {slides.map((s, i) => {
            const active = i === index;
            const Title = i === 0 ? "h1" : "p";
            return (
              <div
                key={i}
                className={`slide-copy${active ? " is-active" : ""}${replayed ? " is-replay" : ""}`}
                aria-roledescription="slide"
                aria-label={`${pad(i + 1)} / ${pad(count)}`}
                aria-hidden={!active}
                inert={!active}
              >
                <p className="eyebrow eyebrow-light">{s.eyebrow}</p>
                {/* Remounted on activation so the words rise again. */}
                <Title className="hero-title" key={active ? `on-${index}` : "off"}>
                  <SplitWords text={s.title} replay />
                </Title>
                <p className="hero-text">{s.text}</p>
              </div>
            );
          })}
        </div>
        {count > 1 && (
          <div className="hero-controls">
            <span className="hero-count">{pad(index + 1)}</span>
            <span className="hero-progress" aria-hidden="true">
              <span key={index} className={`hero-progress-bar${autoplay && !stopped ? "" : " is-static"}${paused ? " is-paused" : ""}`} />
            </span>
            <span className="hero-count is-total">{pad(count)}</span>
            {autoplay && (
              <MotionToggle
                paused={stopped}
                onToggle={() => setStopped((s) => !s)}
                label={labels.pause}
                className="hero-arrow hero-pause"
              />
            )}
            <button type="button" className="hero-arrow" onClick={() => go(index - 1)} aria-label={labels.prev}>
              <ArrowIcon direction="left" size={18} />
            </button>
            <button type="button" className="hero-arrow" onClick={() => go(index + 1)} aria-label={labels.next}>
              <ArrowIcon direction="right" size={18} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
