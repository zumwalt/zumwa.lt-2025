import type { MiddlewareHandler } from "astro";

// The 2012 site lives in zumwalt/zumwalt.github.io. Its GitHub Pages domain is
// still zumwa.lt, so github.io redirects back here; read the built files from
// the repository instead.
const origin = "https://raw.githubusercontent.com/zumwalt/zumwalt.github.io/master";

const contentTypes: Record<string, string> = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  xml: "application/xml",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  svg: "image/svg+xml",
  pdf: "application/pdf",
  woff: "font/woff",
  ttf: "font/ttf",
  eot: "application/vnd.ms-fontobject",
};

// The old site links to its files from the root, such as /img/a.jpg.
const rootPaths = /([=("'])\/(?=(?:case-studies|img|css|js|assets|fonts|portfolio)\/)/g;

export const onRequest: MiddlewareHandler = async (context, next) => {
  const pathname = context.url.pathname;

  if (pathname !== "/2012" && !pathname.startsWith("/2012/")) {
    return next();
  }

  let path = pathname.replace(/^\/2012/, "") || "/";
  if (path.endsWith("/")) path += "index.html";
  else if (!/\.[^/]+$/.test(path)) path += "/index.html";

  const extension = path.split(".").pop()?.toLowerCase() ?? "";
  const contentType = contentTypes[extension];
  if (!contentType) return next();

  try {
    const response = await fetch(origin + path);
    if (!response.ok) return next();

    const headers = {
      "Content-Type": contentType,
      "Cache-Control": import.meta.env.DEV ? "no-cache" : "public, max-age=3600, s-maxage=86400",
    };

    if (["html", "css", "js"].includes(extension)) {
      const body = (await response.text()).replace(rootPaths, "$1/2012/");
      return new Response(body, { headers });
    }

    return new Response(response.body, { headers });
  } catch (error) {
    console.error(`Error fetching ${origin + path}:`, error);
    return next();
  }
};
