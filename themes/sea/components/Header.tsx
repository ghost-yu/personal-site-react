import { work } from "../lib/work";
import { url } from "../../../lib/site";
import { Nav } from "./Nav";
import { ThemePicker } from "./ThemePicker";

export function Header({ path }: { path: string }) {
  return (
    <header className="header">
      <div className="wrap">
        <a href={url("/")} className="brand" aria-label={work.name + " · 首页"}>
          {/* biome-ignore lint/a11y/useAltText: the name is right beside it */}
          <img src={url("/favicon.svg")} width={30} height={30} alt="" />
          {work.name}
        </a>
        <Nav className="nav" pathname={path} />
        <ThemePicker />
      </div>
      <Nav className="mobile-nav" pathname={path} />
    </header>
  );
}
