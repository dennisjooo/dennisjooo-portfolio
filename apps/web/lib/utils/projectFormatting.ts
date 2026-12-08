import { format } from "date-fns";

export function calculateReadTime(text: string): number {
  return Math.ceil(text.split(/\s+/).length / 200);
}

export function getBlogTypeLabel(type: string): string {
  return type === "project" ? "Project" : "Article";
}

export const formatProjectDate = (dateString: string): string =>
  format(new Date(dateString), "d MMM yyyy");
