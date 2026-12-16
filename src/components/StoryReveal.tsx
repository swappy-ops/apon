import { useState } from "react";

interface StoryRevealProps {
  name: string;
  story: string;
  artNote: string;
  sourceLabel: string;
  sourceUrl: string;
}

/**
 * Story reveal for a product concept. Opens on pointer hover, on keyboard
 * focus and on tap/click (which pins it open). No animation is involved, so
 * the story is readable in every state without motion.
 */
export function StoryReveal({ name, story, artNote, sourceLabel, sourceUrl }: StoryRevealProps) {
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = !dismissed && (pinnedOpen || hovered || focused);

  function handleToggle() {
    if (open) {
      setPinnedOpen(false);
      setDismissed(true);
    } else {
      setDismissed(false);
      setPinnedOpen(true);
    }
  }

  return (
    <section
      className="story-reveal"
      onFocus={() => {
        setDismissed(false);
        setFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
          setDismissed(false);
        }
      }}
      onMouseEnter={() => {
        setDismissed(false);
        setHovered(true);
      }}
      onMouseLeave={() => {
        setHovered(false);
        setDismissed(false);
      }}
    >
      <button
        aria-controls="product-story"
        aria-expanded={open}
        className="story-trigger"
        onClick={handleToggle}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setPinnedOpen(false);
            setDismissed(true);
          }
        }}
        type="button"
      >
        <span>The story behind {name}</span>
        <span aria-hidden="true">{open ? "–" : "+"}</span>
      </button>
      <div className="story-panel" id="product-story" hidden={!open}>
        <p>{story}</p>
        <p className="story-art-note">{artNote}</p>
        <p className="story-source">
          Source:{" "}
          <a href={sourceUrl} rel="noopener noreferrer" target="_blank">
            {sourceLabel}
          </a>
        </p>
      </div>
    </section>
  );
}
