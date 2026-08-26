import sanitize from "sanitize-html";

const relationTokens = new Set(["nofollow", "noopener", "noreferrer", "sponsored", "ugc"]);

export function sanitizeArticleHtml(html: string, options: { allowImages?: boolean } = {}) {
  const allowImages = options.allowImages !== false;
  const allowedTags = sanitize.defaults.allowedTags.concat([
    "figure",
    "figcaption",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
    ...(allowImages ? ["img"] : []),
  ]);

  return sanitize(String(html ?? "").slice(0, 250_000), {
    allowedTags,
    allowedAttributes: {
      ...sanitize.defaults.allowedAttributes,
      a: ["href", "title", "target", "rel"],
      ...(allowImages ? { img: ["src", "alt", "width", "height", "loading", "decoding"] } : {}),
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowProtocolRelative: false,
    exclusiveFilter(frame) {
      return frame.tag === "img" && !/^\/uploads\/[a-z0-9][a-z0-9_-]*\.webp$/i.test(frame.attribs.src ?? "");
    },
    transformTags: {
      a(tagName, attributes) {
        const href = String(attributes.href ?? "").trim();
        const external = /^https:\/\//i.test(href);
        const rel = new Set(
          String(attributes.rel ?? "")
            .split(/\s+/)
            .map(token => token.toLowerCase())
            .filter(token => relationTokens.has(token)),
        );
        if (external) {
          rel.add("noopener");
          rel.add("noreferrer");
        }

        return {
          tagName,
          attribs: {
            href,
            ...(attributes.title ? { title: attributes.title.slice(0, 200) } : {}),
            ...(external ? { target: "_blank" } : {}),
            ...(rel.size ? { rel: [...rel].join(" ") } : {}),
          },
        };
      },
      ...(allowImages
        ? {
            img(tagName: string, attributes: Record<string, string>) {
              return {
                tagName,
                attribs: {
                  src: attributes.src ?? "",
                  alt: String(attributes.alt ?? "").replace(/\s+/g, " ").trim().slice(0, 220),
                  loading: "lazy",
                  decoding: "async",
                  ...(attributes.width ? { width: attributes.width } : {}),
                  ...(attributes.height ? { height: attributes.height } : {}),
                },
              };
            },
          }
        : {}),
    },
  }).trim();
}

export function articleTextContent(html: string) {
  return sanitize(String(html ?? ""), { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}
