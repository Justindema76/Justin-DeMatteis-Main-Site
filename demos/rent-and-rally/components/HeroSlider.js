'use client';

import { useEffect, useState } from 'react';

const INTERVAL_MS = 7000;

// Homepage banner slider (same behaviour as the Sunwings one): fades to the next slide every
// 7 seconds, pauses while the mouse or keyboard focus is on it, with arrows, dots and a
// pause button. The slides are built on the server (rrBlocks.jsx) and passed in.
export default function HeroSlider({ slides = [], label = 'Featured rentals' }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || paused || stopped) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % count), INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [count, paused, stopped]);

  if (!count) return null;
  const go = next => setIndex((next + count) % count);

  return (
    <section
      className="hero rr-slider"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="rr-slides">
        {slides.map((slide, i) => (
          <div
            className={`rr-slide ${i === index ? 'is-active' : ''}`}
            key={slide.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
            inert={i !== index ? '' : undefined}
          >
            {slide.content}
          </div>
        ))}
      </div>

      {count > 1 ? (
        <div className="rr-slider-controls">
          <button type="button" className="rr-slider-arrow" onClick={() => go(index - 1)} aria-label="Previous slide">‹</button>
          <div className="rr-slider-dots">
            {slides.map((slide, i) => (
              <button type="button" key={slide.key} className={i === index ? 'is-active' : ''} onClick={() => go(i)} aria-label={`Show slide ${i + 1}`} aria-current={i === index}/>
            ))}
          </div>
          <button type="button" className="rr-slider-arrow" onClick={() => go(index + 1)} aria-label="Next slide">›</button>
          <button type="button" className="rr-slider-arrow" onClick={() => setStopped(v => !v)} aria-label={stopped ? 'Play slideshow' : 'Pause slideshow'} aria-pressed={stopped}>{stopped ? '▶' : '❚❚'}</button>
        </div>
      ) : null}
    </section>
  );
}
