import parse, { Element, type HTMLReactParserOptions } from "html-react-parser";

function getAltFromSrc(src?: string): string {
  if (!src) return "Addact image";
  try {
    const cleanPath = src.split("?")[0].split("#")[0];
    const fileName = cleanPath.split("/").pop() || "";
    const nameWithoutExt = fileName.replace(/\.[^/.]+$/, "");
    const readable = nameWithoutExt.replace(/[_-]+/g, " ").trim();
    return readable || "Addact image";
  } catch {
    return "Addact image";
  }
}

const options: HTMLReactParserOptions = {
  replace(domNode) {
    if (domNode instanceof Element && domNode.name === "img") {
      const currentAlt = domNode.attribs?.alt?.trim();
      if (!currentAlt) {
        domNode.attribs.alt = getAltFromSrc(domNode.attribs?.src);
      }
    }
  },
};

export default function RichText({ html }: { html: string }) {
  return <>{parse(html, options)}</>;
}
