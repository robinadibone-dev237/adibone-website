import { Fragment } from "react";

// Splits a heading into words so each one can rise from behind an invisible line, one after the other
// (see .split in globals.css). Plain server markup: the text stays in the HTML for search engines and
// screen readers, and shows normally without CSS animation support.
export function SplitWords({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className="split">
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
