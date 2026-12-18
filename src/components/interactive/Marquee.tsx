"use client";

import { useState } from "react";
import { MotionToggle } from "./MotionToggle";

// Keyword strip scrolling forever (two identical lists, the track moves by half).
// The words are decoration (hidden from screen readers); the pause button is not.
export function Marquee({ words, pauseLabel }: { words: string[]; pauseLabel: string }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className={`marquee${paused ? " is-paused" : ""}`}>
      <div className="marquee-track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <ul key={copy}>
            {words.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        ))}
      </div>
      <MotionToggle paused={paused} onToggle={() => setPaused((p) => !p)} label={pauseLabel} className="motion-toggle marquee-toggle" />
    </div>
  );
}
