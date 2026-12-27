"use client";

import { url } from "../../../lib/site";
import { nav } from "../resources";

export function Nav({ className, pathname }: { className: string; pathname: string }) {
  const tape = pathname.match(/^\/(?:work\/)?projects\/([a-z0-9_-]+)\/?$/i)?.[1];
  return (
    <nav className={className} aria-label="站内导航">
      {nav.map(({ path, label, short }) => {
        // On small screens the house and the site name already link to the home page.
        if (className === "mobile-nav" && path === "/") return null;
        const href = tape && path === "/work/?view=room" ? path + "&tape=" + tape : path;
        const current = path === "/work/sea/" && pathname.endsWith("/sea/");
        return (
          <a key={path} href={url(href)} aria-current={current ? "page" : undefined} aria-label={label}>
            {className === "mobile-nav" && short ? short : label}
          </a>
        );
      })}
    </nav>
  );
}
