import type { inferRouterOutputs } from "@trpc/server";
import { shotsRouter } from "@/server/trpc/routers/shots";
import { uploadsRouter } from "@/server/trpc/routers/uploads";
import { createTRPCRouter } from "./init";
import { adminRouter } from "./routers/admin";
import { blogsRouter } from "./routers/blogs";
import { certificationsRouter } from "./routers/certifications";
import { contactsRouter } from "./routers/contacts";
import { searchIndexRouter } from "./routers/searchIndex";
import { siteConfigRouter } from "./routers/siteConfig";
import { statusRouter } from "./routers/status";
import { workExperienceRouter } from "./routers/workExperience";

export const appRouter = createTRPCRouter({
  blogs: blogsRouter,
  certifications: certificationsRouter,
  workExperience: workExperienceRouter,
  contacts: contactsRouter,
  siteConfig: siteConfigRouter,
  searchIndex: searchIndexRouter,
  status: statusRouter,
  admin: adminRouter,
  shots: shotsRouter,
  uploads: uploadsRouter,
});

export type AppRouter = typeof appRouter;
export type RouterOutputs = inferRouterOutputs<AppRouter>;
