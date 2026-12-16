import { useEffect } from "react";
import { getPatternFor } from "../../shared/catalogue";
import { assetUrl } from "./asset";

/**
 * Per-route document metadata. The static tags in index.html are the
 * pre-hydration fallback; this keeps the title, description, canonical and
 * social tags in step with the route the customer is actually on.
 *
 * No structured data is emitted: the catalogue is a prototype with demo
 * amounts, so publishing Product/Offer markup would misrepresent it to search
 * engines.
 */

const SITE_NAME = "Apon (আপন)";
const DEFAULT_DESCRIPTION =
  "A considered edit of sarees from Apon (আপন). Browse the collection and confirm availability with us on WhatsApp.";
interface RouteMeta {
  title: string;
  description: string;
  image?: string;
  type: "website" | "product";
  canonical: boolean;
  /** Soft 404s (unknown routes, unknown saree ids) must not be indexed. */
  noindex?: boolean;
}

function metaFor(pathname: string): RouteMeta {
  const productMatch = pathname.match(/^\/saree\/([^/]+)\/?$/);
  if (productMatch) {
    const pattern = getPatternFor(decodeURIComponent(productMatch[1]));
    if (pattern) {
      return {
        title: `${pattern.name} — ${SITE_NAME}`,
        description: `${pattern.name}: a ${pattern.group.toLowerCase()} saree from the Apon collection. Availability and price are confirmed with the seller before payment.`,
        image: pattern.colourways[0].image,
        type: "product",
        canonical: true,
      };
    }
    return {
      title: `Saree not found — ${SITE_NAME}`,
      description: "This saree is not part of the Apon collection.",
      type: "website",
      canonical: false,
      noindex: true,
    };
  }

  switch (pathname) {
    case "/":
      return {
        title: `${SITE_NAME} — Sarees, considered`,
        description: DEFAULT_DESCRIPTION,
        type: "website",
        canonical: true,
      };
    case "/sarees":
      return {
        title: `Shop all sarees — ${SITE_NAME}`,
        description: "Every saree in the Apon collection, filterable by colour.",
        type: "website",
        canonical: true,
      };
    case "/everyday":
      return {
        title: `Everyday sarees — ${SITE_NAME}`,
        description: "Celebrate beauty in everyday dressing: the Apon Everyday collection, browsable by colour.",
        type: "website",
        canonical: true,
      };
    case "/festive":
      return {
        title: `Festive sarees — ${SITE_NAME}`,
        description:
          "A little more colour for the moments worth celebrating: the Apon Festive collection, browsable by colour.",
        type: "website",
        canonical: true,
      };
    case "/bag":
      return {
        title: `Your bag — ${SITE_NAME}`,
        description: "Review the saree concepts in your bag before continuing to your details.",
        type: "website",
        canonical: false,
      };
    case "/checkout":
      return {
        title: `Your details — ${SITE_NAME}`,
        description: "Add the details used to prepare your WhatsApp order message.",
        type: "website",
        canonical: false,
      };
    case "/confirm":
      return {
        title: `Your order message — ${SITE_NAME}`,
        description: "Review the WhatsApp order message before you send it.",
        type: "website",
        canonical: false,
      };
    case "/how-to-order":
    case "/policies":
      return {
        title: `How to Order — ${SITE_NAME}`,
        description:
          "The weaving tradition, how a Santipuri saree is put together, and how an order is confirmed, paid for and delivered.",
        type: "website",
        canonical: true,
      };
    default:
      return {
        title: `Page not found — ${SITE_NAME}`,
        description: "This page is not part of the Apon storefront.",
        type: "website",
        canonical: false,
        noindex: true,
      };
  }
}

function upsertMeta(attribute: "name" | "property", key: string, content: string | null) {
  const selector = `meta[${attribute}="${key}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (content === null) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function upsertCanonical(href: string | null) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (href === null) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.appendChild(element);
  }
  element.href = href;
}

export function useDocumentMeta(pathname: string): void {
  useEffect(() => {
    const meta = metaFor(pathname);
    const origin = window.location.origin;
    const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
    const url = `${origin}${base}${pathname === "/" ? "/" : pathname.replace(/\/$/, "")}`;
    const image = meta.image ? new URL(assetUrl(meta.image), origin).href : null;

    document.title = meta.title;
    upsertMeta("name", "description", meta.description);
    upsertMeta("name", "robots", meta.noindex ? "noindex" : null);
    upsertCanonical(meta.canonical ? url : null);

    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("property", "og:title", meta.title);
    upsertMeta("property", "og:description", meta.description);
    upsertMeta("property", "og:type", meta.type);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:image", image);
    upsertMeta("property", "og:image:alt", image ? `Catalogue image for ${meta.title}` : null);

    upsertMeta("name", "twitter:card", image ? "summary_large_image" : "summary");
    upsertMeta("name", "twitter:title", meta.title);
    upsertMeta("name", "twitter:description", meta.description);
    upsertMeta("name", "twitter:image", image);
  }, [pathname]);
}
