import { work } from "../lib/work";
import { url } from "../../../lib/site";
import { Pic } from "./Pic";
import { ThemeRow } from "./ThemePicker";

export function Footer() {
  return (
    <footer className="footer">
      <Pic name="ground" width={2400} height={260} className="ground" />
      <div className="footer-body">
        <div className="wrap">
          <h4>选择风景</h4>
          <ThemeRow />
          <p className="small">
            © {new Date().getFullYear()} {work.name} ·{" "}
            <a href={url("/work/projects/")}>{work.methods.title}</a> ·{" "}
            <a href="https://github.com/umutxyp/Personal-Website">主题源码</a> ·{" "}
            <a href={url("/work/credits/umutxyp.txt")}>MIT</a> ·{" "}
            <a href={url("/work/credits/silhouettes.txt")}>剪影署名</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
