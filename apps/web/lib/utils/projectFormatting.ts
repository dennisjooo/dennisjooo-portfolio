import { format } from "date-fns";

export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function calculateReadTime(text: string): number {
  return Math.max(1, Math.ceil(countWords(text) / 200));
}

export function getBlogTypeLabel(type: string): string {
  return type === "project" ? "Project" : "Article";
}

export const formatProjectDate = (dateString: string): string =>
  format(new Date(dateString), "d MMM yyyy");
