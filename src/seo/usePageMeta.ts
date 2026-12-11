import { useEffect } from "react";
import { SITE_URL } from "./siteConfig";

interface PageMeta {
  title: string;
  description: string;
  path: string;
}

const setHeadTag = (
  selector: string,
  create: () => HTMLElement,
  attr: string,
  value: string
) => {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};

const setMeta = (key: "name" | "property", id: string, content: string) =>
  setHeadTag(
    `meta[${key}="${id}"]`,
    () => {
      const m = document.createElement("meta");
      m.setAttribute(key, id);
      return m;
    },
    "content",
    content
  );

export const usePageMeta = ({ title, description, path }: PageMeta) => {
  useEffect(() => {
    const url = `${SITE_URL}${path}`;
    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setHeadTag(
      'link[rel="canonical"]',
      () => {
        const l = document.createElement("link");
        l.setAttribute("rel", "canonical");
        return l;
      },
      "href",
      url
    );
  }, [title, description, path]);
};
