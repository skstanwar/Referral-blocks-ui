import type { MetadataRoute } from "next";

type Product = {
  slug: string;
  updatedAt?: string;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    "https://www.aosctrl.com";
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  const baseRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/about`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/account`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  try {
    const response = await fetch(`${apiUrl}/products?limit=100`, {
      cache: "no-store",
    });
    if (!response.ok) return baseRoutes;
    const data = await response.json();
    const products = Array.isArray(data.items) ? data.items as Product[] : [];
    const productRoutes = products
      .filter((product) => product.slug)
      .map((product) => ({
        url: `${siteUrl}/product/${encodeURIComponent(product.slug)}`,
        lastModified: product.updatedAt ? new Date(product.updatedAt) : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
    return [...baseRoutes, ...productRoutes];
  } catch {
    return baseRoutes;
  }
}
