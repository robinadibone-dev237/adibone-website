import { Fragment } from "react";

// Splits a heading into words so each one can rise from behind an invisible line, one after the other
// (see .split in globals.css). Plain server markup: the text stays in the HTML for search engines and
// screen readers, and shows normally without CSS animation support.
// `replay`: used by the hero slider, whose words animate again at each slide change.
export function SplitWords({ text, replay = false }: { text: string; replay?: boolean }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className={replay ? "split split-replay" : "split"}>
      {/* The space sits between the word boxes: inside an inline-block it would be dropped. */}
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="w">
            <span className="wi" style={{ "--w": i } as React.CSSProperties}>
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}
