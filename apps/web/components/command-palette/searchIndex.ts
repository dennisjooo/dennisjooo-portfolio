import { SEARCH_BODY_LIMIT } from "@/lib/constants/searchLimits";
import type { ShotIndexEntry } from "@/lib/site-manifest/fetchShotIndex";
import { resolveBlogSlug } from "@/lib/utils/urlHelpers";
import {
  getContextSnippet,
  matchesSearch,
  type SearchOptions,
} from "./textSearch";

type Searchable<T> = T & { rawContent: string };
export type Found<T> = Searchable<T> & { context: string | null };

type Project = {
  title: string;
  description: string;
  slug?: string | null;
  type: string;
  blogPost?: string;
};

type WorkExperience = {
  id: string;
  title: string;
  company: string;
  date: string;
  responsibilities: string[];
};

export type FoundProject = Found<Project & { path: string }>;
export type FoundWorkExperience = Found<WorkExperience>;
export type FoundShot = Found<ShotIndexEntry>;

export function indexProjects(projects: Project[]) {
  return projects.map((project) => ({
    ...project,
    path: `/blogs/${resolveBlogSlug(project.title, project.slug)}`,
    rawContent: `${project.title} ${project.description} ${(project.blogPost ?? "").slice(0, SEARCH_BODY_LIMIT)}`,
  }));
}

export function indexWorkExperience(experiences: WorkExperience[]) {
  return experiences.map((work) => ({
    ...work,
    rawContent: `${work.title} ${work.company} ${work.responsibilities.join(" ")}`,
  }));
}

export function indexShots(shots: ShotIndexEntry[]) {
  return shots.map((shot) => ({
    ...shot,
    rawContent: `${shot.title} ${shot.place} ${shot.notes.slice(0, SEARCH_BODY_LIMIT)}`,
  }));
}

export function searchIn<T>(
  items: Searchable<T>[],
  term: string,
  options: SearchOptions,
): Found<T>[] {
  if (!term) return [];
  return items
    .filter((item) => matchesSearch(item.rawContent, term, options))
    .map((item) => ({
      ...item,
      context: getContextSnippet(item.rawContent, term, options),
    }));
}
