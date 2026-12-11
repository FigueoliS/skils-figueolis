import type { MetadataRoute } from "next";

/** Painel privado: nada para indexar (reforça o X-Robots-Tag do next.config). */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
