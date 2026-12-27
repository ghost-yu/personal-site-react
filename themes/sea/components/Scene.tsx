"use client";

import type { CSSProperties } from "react";
import { scenes } from "../resources";
import { useTheme } from "./theme";
import { url } from "../../../lib/site";

type Page = keyof typeof scenes.pages;

/**
 * The theme's world, from the spot that belongs to this page: the whole width of the screen,
 * cropped to it from the bottom, and kept by the part that matters (the animal). The page's background is the top of
 * the sky, so the picture fades into the page with no edge.
 */
export function Scene({
  page,
  small = false,
}: { page: Page; small?: boolean }) {
  const theme = useTheme();
  const spot = scenes.pages[page];
  const file = "world-" + spot.v;
  return (
    <div
      className={`scene${small ? " small" : ""}`}
      style={{ "--focus": `${spot.focus * 100}%` } as CSSProperties}
      aria-hidden="true"
    >
      {theme && (
        <img
          key={theme}
          src={url(`/work/scenes/${theme}/${file}.svg`)}
          alt=""
          decoding="async"
          fetchPriority={page === "home" ? "high" : "auto"}
        />
      )}
    </div>
  );
}
