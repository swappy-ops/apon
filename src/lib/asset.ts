/**
 * Public assets are referenced from the site root ("/images/..."), but the
 * build can be served from a sub-path (GitHub Pages uses /apon/). Vite exposes
 * that prefix as BASE_URL, so every root-relative asset goes through here.
 */
export function assetUrl(path: string): string {
  const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
  return `${base}${path}`;
}

/** The router basename: "/apon" on GitHub Pages, undefined at the site root. */
export const routerBasename = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "") || undefined;
