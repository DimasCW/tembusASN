import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/pricing", "/belajar", "/belajar/"],
      disallow: ["/admin/", "/api/", "/exam/", "/result/", "/checkout/", "/dashboard/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
