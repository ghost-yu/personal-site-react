import data from "../../../.generated/work.json";
import { url } from "../../../lib/site";

export type Project = {
  slug: string;
  title: string;
  shortTitle: string;
  role: string;
  date: string;
  summary: string;
  tags: string[];
  status: "done" | "in-progress";
  html: string;
  image: string;
  alt: string;
  gallery: { image: string; alt: string }[];
};

// The shared site generator validates and renders the Markdown before export.
export const work = data as {
  name: string;
  headline: string;
  intro: string;
  description: string;
  methods: { title: string; intro: string; html: string };
  projects: Project[];
};

export const workPath = (slug: string) => url("/work/projects/" + encodeURIComponent(slug) + "/");
