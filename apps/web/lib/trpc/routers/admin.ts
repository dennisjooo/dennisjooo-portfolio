import { desc, count } from "drizzle-orm";
import { db, blogs, contacts, workExperiences, certifications } from "@/lib/db";
import { notPreviewFilter } from "@/lib/db/blogFilters";
import { createTRPCRouter, protectedProcedure } from "../init";

export const adminRouter = createTRPCRouter({
  counts: protectedProcedure.query(async () => {
    const [blogCount, workCount, certCount, contactCount] = await Promise.all([
      db.select({ count: count() }).from(blogs).where(notPreviewFilter()),
      db.select({ count: count() }).from(workExperiences),
      db.select({ count: count() }).from(certifications),
      db.select({ count: count() }).from(contacts),
    ]);
    return {
      blogs: blogCount[0]?.count ?? 0,
      workExperience: workCount[0]?.count ?? 0,
      certifications: certCount[0]?.count ?? 0,
      contacts: contactCount[0]?.count ?? 0,
    };
  }),

  recentActivity: protectedProcedure.query(async () => {
    const [recentBlogs, recentWork, recentCerts, recentContacts] =
      await Promise.all([
        db
          .select({
            id: blogs.id,
            title: blogs.title,
            type: blogs.type,
            status: blogs.status,
            updatedAt: blogs.updatedAt,
          })
          .from(blogs)
          .where(notPreviewFilter())
          .orderBy(desc(blogs.updatedAt))
          .limit(5),
        db
          .select({
            id: workExperiences.id,
            title: workExperiences.title,
            company: workExperiences.company,
            updatedAt: workExperiences.updatedAt,
          })
          .from(workExperiences)
          .orderBy(desc(workExperiences.updatedAt))
          .limit(3),
        db
          .select({
            id: certifications.id,
            title: certifications.title,
            issuer: certifications.issuer,
            updatedAt: certifications.updatedAt,
          })
          .from(certifications)
          .orderBy(desc(certifications.updatedAt))
          .limit(3),
        db
          .select({
            id: contacts.id,
            label: contacts.label,
            updatedAt: contacts.updatedAt,
          })
          .from(contacts)
          .orderBy(desc(contacts.updatedAt))
          .limit(3),
      ]);

    const items = [
      ...recentBlogs.map((b) => ({
        id: b.id,
        title: b.title,
        type: b.type as "blog" | "project",
        updatedAt: b.updatedAt,
        meta: b.status,
      })),
      ...recentWork.map((w) => ({
        id: w.id,
        title: `${w.title} at ${w.company}`,
        type: "work-experience" as const,
        updatedAt: w.updatedAt,
        meta: undefined as string | undefined,
      })),
      ...recentCerts.map((c) => ({
        id: c.id,
        title: c.title,
        type: "certification" as const,
        updatedAt: c.updatedAt,
        meta: c.issuer,
      })),
      ...recentContacts.map((c) => ({
        id: c.id,
        title: c.label,
        type: "contact" as const,
        updatedAt: c.updatedAt,
        meta: undefined as string | undefined,
      })),
    ];

    items.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    return items.slice(0, 8);
  }),
});
