import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/site-url";

// Built per request: the Docker build has no database, and new or
// unpublished works must show up without a rebuild.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();

  const [works, categories] = await Promise.all([
    prisma.work.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true, publishedAt: true },
      orderBy: { publishedAt: "desc" },
    }),
    prisma.category.findMany({
      select: {
        slug: true,
        updatedAt: true,
        works: {
          where: { published: true },
          select: { updatedAt: true },
          orderBy: { updatedAt: "desc" },
          take: 1,
        },
      },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const latestWork = works.reduce<Date | undefined>(
    (latest, work) => (!latest || work.updatedAt > latest ? work.updatedAt : latest),
    undefined,
  );

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: latestWork, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/categories`, lastModified: latestWork, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.4 },
  ];

  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => {
    const newest = category.works[0]?.updatedAt;
    return {
      url: `${base}/categories/${encodeURIComponent(category.slug)}`,
      lastModified: newest && newest > category.updatedAt ? newest : category.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    };
  });

  const workPages: MetadataRoute.Sitemap = works.map((work) => ({
    url: `${base}/works/${encodeURIComponent(work.slug)}`,
    lastModified: work.updatedAt,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticPages, ...categoryPages, ...workPages];
}
